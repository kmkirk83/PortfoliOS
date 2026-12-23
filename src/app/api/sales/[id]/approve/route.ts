import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { salesSessionCookieName, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
class ApprovalConflict extends Error {}
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!verifySalesSession(request.cookies.get(salesSessionCookieName())?.value)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  let expectedRevision: number | null = null;
  try {
    const body = await request.json().catch(() => null);
    if (body && body.expectedRevision !== undefined) {
      if (!Number.isInteger(body.expectedRevision)) return NextResponse.json({ error: "expectedRevision must be an integer." }, { status: 400 });
      expectedRevision = body.expectedRevision;
    }
  } catch { /* empty body: revision check skipped for legacy callers */ }
  const listing = await prisma.saleListing.findUnique({ where: { id }, include: { asset: true } });
  if (!listing) return NextResponse.json({ error: "Listing draft not found." }, { status: 404 });
  if (listing.approvalStatus === "APPROVED_TO_PUBLISH") return NextResponse.json({ listing, message: "Already approved for manual marketplace handoff." });
  if (listing.asset?.inventoryStatus === "UNAVAILABLE") return NextResponse.json({ error: "Repository is no longer in the eligible inventory; rescan before approving." }, { status: 409 });
  try {
    const updated = await prisma.$transaction(async (tx: any) => {
      // Bind approval to the reviewed revision and enforce the lock at the write.
      const result = await tx.saleListing.updateMany({
        where: { id, approvalStatus: { not: "APPROVED_TO_PUBLISH" }, ...(expectedRevision !== null ? { revision: expectedRevision } : {}) },
        data: { approvalStatus: "APPROVED_TO_PUBLISH", approvedAt: new Date(), revision: { increment: 1 } }
      });
      if (result.count === 0) throw new ApprovalConflict("Listing changed since it was reviewed; refresh and re-review before approving.");
      await tx.saleAsset.update({ where: { id: listing.saleAssetId }, data: { status: "APPROVED_TO_PUBLISH" } });
      await tx.saleActivity.create({ data: { saleAssetId: listing.saleAssetId, action: "APPROVED_FOR_MANUAL_HANDOFF", actor: "owner", detail: { listingId: id, marketplace: listing.marketplace, revision: expectedRevision } } });
      await tx.auditEvent.create({ data: { actor: "owner", action: "SALE_LISTING_APPROVED_FOR_HANDOFF", target: id, detail: { marketplace: listing.marketplace, revision: expectedRevision } } });
      return tx.saleListing.findUnique({ where: { id } });
    });
    return NextResponse.json({ listing: updated, message: "Approved for manual handoff. This does not publish the listing or incur marketplace fees." });
  } catch (e) {
    if (e instanceof ApprovalConflict) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}
