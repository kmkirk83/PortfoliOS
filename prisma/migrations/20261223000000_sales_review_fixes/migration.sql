-- Sales Engine review fixes + migration convergence.
-- Forward-only: init history is preserved; databases that applied the original
-- init (SET NULL on required relations) converge to the RESTRICT constraints a
-- fresh database gets, without editing already-applied migration files.

-- (e) Required-relation delete rules: RESTRICT (6 constraints).
ALTER TABLE "Spec" DROP CONSTRAINT IF EXISTS "Spec_projectId_fkey";
ALTER TABLE "Spec" ADD CONSTRAINT "Spec_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AgentAssignment" DROP CONSTRAINT IF EXISTS "AgentAssignment_taskId_fkey";
ALTER TABLE "AgentAssignment" ADD CONSTRAINT "AgentAssignment_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "AgentAssignment" DROP CONSTRAINT IF EXISTS "AgentAssignment_agentConfigId_fkey";
ALTER TABLE "AgentAssignment" ADD CONSTRAINT "AgentAssignment_agentConfigId_fkey" FOREIGN KEY ("agentConfigId") REFERENCES "AgentConfig"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "JobCheckpoint" DROP CONSTRAINT IF EXISTS "JobCheckpoint_runId_fkey";
ALTER TABLE "JobCheckpoint" ADD CONSTRAINT "JobCheckpoint_runId_fkey" FOREIGN KEY ("runId") REFERENCES "ExecutionRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Commit" DROP CONSTRAINT IF EXISTS "Commit_repositoryId_fkey";
ALTER TABLE "Commit" ADD CONSTRAINT "Commit_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "Repository"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "PullRequest" DROP CONSTRAINT IF EXISTS "PullRequest_repositoryId_fkey";
ALTER TABLE "PullRequest" ADD CONSTRAINT "PullRequest_repositoryId_fkey" FOREIGN KEY ("repositoryId") REFERENCES "Repository"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- (c) Immutable GitHub repository identity + inventory availability.
-- owner/name is reusable, so it stops being unique; githubRepoId is.
ALTER TABLE "SaleAsset" ADD COLUMN "githubRepoId" INTEGER;
ALTER TABLE "SaleAsset" ADD COLUMN "inventoryStatus" TEXT NOT NULL DEFAULT 'UNKNOWN';
DROP INDEX IF EXISTS "SaleAsset_repoFullName_key";
CREATE INDEX "SaleAsset_repoFullName_idx" ON "SaleAsset"("repoFullName");
CREATE UNIQUE INDEX "SaleAsset_githubRepoId_key" ON "SaleAsset"("githubRepoId");

-- (a) Listing revision for approval binding / optimistic concurrency.
ALTER TABLE "SaleListing" ADD COLUMN "revision" INTEGER NOT NULL DEFAULT 1;

-- (5) One active draft per asset+marketplace. Withdraw duplicate active drafts
-- created by past scan races (keep the earliest), then enforce uniqueness.
-- Withdrawn listings are excluded so a replacement draft can still be created.
UPDATE "SaleListing" AS dup SET "status" = 'WITHDRAWN'
FROM "SaleListing" AS keep
WHERE dup."saleAssetId" = keep."saleAssetId"
  AND dup."marketplace" = keep."marketplace"
  AND dup."status" <> 'WITHDRAWN' AND keep."status" <> 'WITHDRAWN'
  AND (keep."createdAt" < dup."createdAt" OR (keep."createdAt" = dup."createdAt" AND keep."id" < dup."id"));
CREATE UNIQUE INDEX "SaleListing_active_draft_key"
  ON "SaleListing"("saleAssetId", "marketplace") WHERE "status" <> 'WITHDRAWN';
