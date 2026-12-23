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
        id: repo.id, name: repo.name, fullName: repo.fullName, url: repo.url, language: repo.language,
        private: repo.isPrivate, description: repo.description, updatedAt: repo.updatedAt,
        isFork: repo.isFork, archived: repo.archived, source: "live GitHub owner inventory"
      }))
    : registry.map(repo => ({ ...repo, fullName: `kmkirk83/${repo.name}`, source: "bundled registry snapshot" }));
  const candidates = source.map(assessSaleCandidate).filter(Boolean);
  const liveInventory = liveRepos !== null;
  const seenRepoIds: number[] = [];
  let scanned = 0;
  for (const candidate of candidates) {
    if (!candidate) continue;
    const draft = makeListingDraft(candidate);
    if (candidate.githubRepoId !== null) seenRepoIds.push(candidate.githubRepoId);
    // Serialize per repository identity so web and worker scans cannot race:
    // asset resolution and active-draft creation happen under one advisory lock,
    // backed by a partial unique index on active listings (see migration).
    await prisma.$transaction(async (tx: any) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`sale-asset:${candidate.githubRepoId ?? candidate.repoFullName}`}))`;
      // Immutable GitHub repo id is the identity when known; owner/name is
      // reusable, so a name match with a different id is a different asset.
      let found = candidate.githubRepoId !== null
        ? await tx.saleAsset.findUnique({ where: { githubRepoId: candidate.githubRepoId } })
        : await tx.saleAsset.findFirst({ where: { repoFullName: candidate.repoFullName, githubRepoId: null } });
      const fields = {
        name: candidate.name, repoFullName: candidate.repoFullName, githubRepoId: candidate.githubRepoId,
        repoUrl: candidate.repoUrl, description: candidate.description, language: candidate.language,
        isPrivate: candidate.isPrivate, readinessScore: candidate.readinessScore,
        blockers: candidate.blockers, evidence: candidate.evidence, lastScannedAt: new Date(),
        inventoryStatus: liveInventory ? "ELIGIBLE" : "UNKNOWN"
      };
      found = found
        ? await tx.saleAsset.update({ where: { id: found.id }, data: fields })
        : await tx.saleAsset.create({ data: { ...fields, status: "NEEDS_WORK" } });
      const existing = await tx.saleListing.findFirst({
        where: { saleAssetId: found.id, marketplace: "flippa", status: { not: "WITHDRAWN" } }
      });
      if (!existing) {
        try {
          await tx.saleListing.create({ data: { saleAssetId: found.id, marketplace: "flippa", ...draft } });
        } catch (e: any) {
          if (e?.code !== "P2002") throw e; // concurrent scan won; its draft is authoritative
        }
      }
      await tx.saleActivity.create({
        data: { saleAssetId: found.id, action: "SCANNED", detail: { readinessScore: candidate.readinessScore, blockers: candidate.blockers.length } }
      });
    });
    scanned++;
  }
  if (liveInventory) {
    // Distinguish "not in current eligible inventory" from eligible: prior
    // approvals stay recorded but are flagged unavailable until a rescan sees
    // the same repository instance again. Registry fallback never does this.
    await prisma.saleAsset.updateMany({
      where: { githubRepoId: { not: null, notIn: seenRepoIds }, inventoryStatus: { not: "UNAVAILABLE" } },
      data: { inventoryStatus: "UNAVAILABLE" }
    });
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
