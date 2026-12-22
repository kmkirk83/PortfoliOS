import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { assessSaleCandidate, makeListingDraft } from "@/lib/sales";
import registry from "@/data/registry.json";
export const runtime = "nodejs";
export async function POST() {
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ error: "Database is not configured. Set DATABASE_URL and run npm run db:migrate." }, { status: 503 });
  const candidates = registry.map(assessSaleCandidate).filter(Boolean);
  let scanned = 0;
  for (const candidate of candidates) {
    if (!candidate) continue;
    const draft = makeListingDraft(candidate);
    const asset = await prisma.saleAsset.upsert({
      where: { repoFullName: candidate.repoFullName },
      create: { ...candidate, status: "NEEDS_WORK", blockers: candidate.blockers, evidence: candidate.evidence },
      update: { name: candidate.name, repoUrl: candidate.repoUrl, description: candidate.description, language: candidate.language, isPrivate: candidate.isPrivate, readinessScore: candidate.readinessScore, blockers: candidate.blockers, evidence: candidate.evidence, lastScannedAt: new Date() }
    });
    const existing = await prisma.saleListing.findFirst({ where: { saleAssetId: asset.id, marketplace: "flippa", status: { not: "WITHDRAWN" } } });
    if (!existing) {
      await prisma.saleListing.create({ data: { saleAssetId: asset.id, marketplace: "flippa", ...draft } });
    }
    await prisma.saleActivity.create({ data: { saleAssetId: asset.id, action: "SCANNED", detail: { readinessScore: candidate.readinessScore, blockers: candidate.blockers.length } } });
    scanned++;
  }
  await prisma.auditEvent.create({ data: { actor: "sales-engine", action: "SALES_PORTFOLIO_SCAN", target: "portfolio", detail: { scanned } } });
  return NextResponse.json({ scanned, status: "completed", note: "Drafts are internal only. No marketplace listings were published and no pricing or performance claims were invented." });
}
