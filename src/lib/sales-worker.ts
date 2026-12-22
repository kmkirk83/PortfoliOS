import { getPrisma } from "@/lib/db";
import { assessSaleCandidate, makeListingDraft } from "@/lib/sales";
import registry from "@/data/registry.json";
import { GitHubAdapter } from "@/lib/github";

export async function scanSalesPortfolio() {
  const prisma = await getPrisma() as any;
  if (!prisma) throw new Error("Database is not configured. Set DATABASE_URL and run npm run db:migrate.");
  const github = new GitHubAdapter();
  const liveRepos = github.configured ? await github.listPortfolioRepositories() : null;
  const owner = (process.env.GITHUB_OWNER ?? "kmkirk83").toLowerCase();
  const source = liveRepos !== null
    ? liveRepos.filter(repo => repo.fullName.split("/")[0].toLowerCase() === owner).map(repo => ({
        name: repo.name, fullName: repo.fullName, url: repo.url, language: repo.language,
        private: repo.isPrivate, description: repo.description, updatedAt: repo.updatedAt,
        isFork: repo.isFork, archived: repo.archived, source: "live GitHub owner inventory"
      }))
    : registry.map(repo => ({ ...repo, fullName: `kmkirk83/${repo.name}`, source: "bundled registry snapshot" }));
  const candidates = source.map(assessSaleCandidate).filter(Boolean);
  let scanned = 0;
  for (const candidate of candidates) {
    if (!candidate) continue;
    const draft = makeListingDraft(candidate);
    const asset = await prisma.saleAsset.upsert({
      where: { repoFullName: candidate.repoFullName },
      create: { ...candidate, status: "NEEDS_WORK", blockers: candidate.blockers, evidence: candidate.evidence },
      update: {
        name: candidate.name, repoUrl: candidate.repoUrl, description: candidate.description,
        language: candidate.language, isPrivate: candidate.isPrivate,
        readinessScore: candidate.readinessScore, blockers: candidate.blockers,
        evidence: candidate.evidence, lastScannedAt: new Date()
      }
    });
    const existing = await prisma.saleListing.findFirst({
      where: { saleAssetId: asset.id, marketplace: "flippa", status: { not: "WITHDRAWN" } }
    });
    if (!existing) {
      await prisma.saleListing.create({ data: { saleAssetId: asset.id, marketplace: "flippa", ...draft } });
    }
    await prisma.saleActivity.create({
      data: { saleAssetId: asset.id, action: "SCANNED", detail: { readinessScore: candidate.readinessScore, blockers: candidate.blockers.length } }
    });
    scanned++;
  }
  await prisma.auditEvent.create({
    data: { actor: "sales-engine", action: "SALES_PORTFOLIO_SCAN", target: "portfolio", detail: { scanned } }
  });
  return {
    scanned,
    source: liveRepos !== null ? "live-github-owner-inventory" : "bundled-registry-fallback",
    status: "completed" as const
  };
}
