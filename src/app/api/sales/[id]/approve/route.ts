import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { salesSessionCookieName, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!verifySalesSession(request.cookies.get(salesSessionCookieName())?.value)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  const listing = await prisma.saleListing.findUnique({ where: { id }, include: { asset: true } });
  if (!listing) return NextResponse.json({ error: "Listing draft not found." }, { status: 404 });
  if (listing.approvalStatus === "APPROVED_TO_PUBLISH") return NextResponse.json({ listing, message: "Already approved for manual marketplace handoff." });
  const updated = await prisma.saleListing.update({ where: { id }, data: { approvalStatus: "APPROVED_TO_PUBLISH", approvedAt: new Date() } });
  await prisma.saleAsset.update({ where: { id: listing.saleAssetId }, data: { status: "APPROVED_TO_PUBLISH" } });
  await prisma.saleActivity.create({ data: { saleAssetId: listing.saleAssetId, action: "APPROVED_FOR_MANUAL_HANDOFF", actor: "owner", detail: { listingId: id, marketplace: listing.marketplace } } });
  await prisma.auditEvent.create({ data: { actor: "owner", action: "SALE_LISTING_APPROVED_FOR_HANDOFF", target: id, detail: { marketplace: listing.marketplace } } });
  return NextResponse.json({ listing: updated, message: "Approved for manual handoff. This does not publish the listing or incur marketplace fees." });
}
