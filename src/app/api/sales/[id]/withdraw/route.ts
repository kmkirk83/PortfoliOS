import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { salesSessionCookieName, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
class WithdrawConflict extends Error {}
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!verifySalesSession(request.cookies.get(salesSessionCookieName())?.value)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const listing = await prisma.saleListing.findUnique({ where: { id } });
  if (!listing) return NextResponse.json({ error: "Listing draft not found." }, { status: 404 });
  try {
    const updated = await prisma.$transaction(async (tx: any) => {
      const result = await tx.saleListing.updateMany({
        where: { id, approvalStatus: "APPROVED_TO_PUBLISH" },
        data: { approvalStatus: "PENDING", approvedAt: null, revision: { increment: 1 } }
      });
      if (result.count === 0) throw new WithdrawConflict("Listing is not currently approved.");
      await tx.saleAsset.updateMany({ where: { id: listing.saleAssetId, status: "APPROVED_TO_PUBLISH" }, data: { status: "NEEDS_WORK" } });
      await tx.saleActivity.create({ data: { saleAssetId: listing.saleAssetId, action: "APPROVAL_WITHDRAWN", actor: "owner", detail: { listingId: id, marketplace: listing.marketplace } } });
      await tx.auditEvent.create({ data: { actor: "owner", action: "SALE_LISTING_APPROVAL_WITHDRAWN", target: id, detail: { marketplace: listing.marketplace } } });
      return tx.saleListing.findUnique({ where: { id } });
    });
    return NextResponse.json({ listing: updated, message: "Approval withdrawn. The draft is editable again; history is preserved." });
  } catch (e) {
    if (e instanceof WithdrawConflict) return NextResponse.json({ error: e.message }, { status: 409 });
    throw e;
  }
}
