import { NextRequest, NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { salesSessionCookieName, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
export async function PUT(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!verifySalesSession(request.cookies.get(salesSessionCookieName())?.value)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await context.params;
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }
  const current = await prisma.saleListing.findUnique({ where: { id }, select: { id: true, saleAssetId: true, approvalStatus: true } });
  if (!current) return NextResponse.json({ error: "Listing draft not found." }, { status: 404 });
  if (current.approvalStatus === "APPROVED_TO_PUBLISH") return NextResponse.json({ error: "Approved drafts are locked. Withdraw approval before editing." }, { status: 409 });
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const summary = typeof body.summary === "string" ? body.summary.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  if (!title || !summary || !description || !category) return NextResponse.json({ error: "Title, summary, description, and category are required." }, { status: 400 });
  const askingPrice = body.askingPrice === null || body.askingPrice === "" ? null : Number(body.askingPrice);
  const monthlyRevenue = body.monthlyRevenue === null || body.monthlyRevenue === "" ? null : Number(body.monthlyRevenue);
  const monthlyProfit = body.monthlyProfit === null || body.monthlyProfit === "" ? null : Number(body.monthlyProfit);
  const monthlyTraffic = body.monthlyTraffic === null || body.monthlyTraffic === "" ? null : Number(body.monthlyTraffic);
  for (const [label, value] of [["askingPrice", askingPrice], ["monthlyRevenue", monthlyRevenue], ["monthlyProfit", monthlyProfit], ["monthlyTraffic", monthlyTraffic]] as const) {
    if (value !== null && (!Number.isFinite(value) || value < 0 || (label === "askingPrice" && !Number.isInteger(value)) || (label === "monthlyTraffic" && !Number.isInteger(value)))) {
      return NextResponse.json({ error: `Invalid ${label}; use a non-negative ${label === "askingPrice" || label === "monthlyTraffic" ? "whole number" : "number"}.` }, { status: 400 });
    }
  }
  const financialEvidence = Array.isArray(body.financialEvidence) ? body.financialEvidence.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map(v => v.trim()) : [];
  if ([monthlyRevenue, monthlyProfit, monthlyTraffic].some(v => v !== null) && financialEvidence.length === 0) {
    return NextResponse.json({ error: "Attach at least one evidence reference before saving revenue, profit, or traffic metrics." }, { status: 400 });
  }
  // Enforce the approved-draft lock in the write predicate, not just the read above,
  // so an approval landing after the read cannot be overwritten by this save.
  const listing = await prisma.$transaction(async (tx: any) => {
    const result = await tx.saleListing.updateMany({
      where: { id, approvalStatus: { not: "APPROVED_TO_PUBLISH" } },
      data: { title, summary, description, category, askingPrice, monthlyRevenue, monthlyProfit, monthlyTraffic, financialEvidence: financialEvidence.length ? financialEvidence : null, revision: { increment: 1 } }
    });
    if (result.count === 0) return null;
    await tx.saleActivity.create({ data: { saleAssetId: current.saleAssetId, action: "LISTING_DRAFT_UPDATED", actor: "owner", detail: { listingId: id } } });
    return tx.saleListing.findUnique({ where: { id } });
  });
  if (!listing) return NextResponse.json({ error: "Approved drafts are locked. Withdraw approval before editing." }, { status: 409 });
  return NextResponse.json({ listing });
}
