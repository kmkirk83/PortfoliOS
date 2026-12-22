CREATE TYPE "SaleAssetStatus" AS ENUM ('DISCOVERED', 'NEEDS_WORK', 'READY_FOR_REVIEW', 'APPROVED_TO_PUBLISH', 'PUBLISHED', 'IN_NEGOTIATION', 'SOLD', 'WITHDRAWN');

CREATE TABLE "SaleAsset" (
  "id" TEXT NOT NULL,
  "repoFullName" TEXT NOT NULL,
  "repoUrl" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "language" TEXT,
  "isPrivate" BOOLEAN NOT NULL DEFAULT false,
  "status" "SaleAssetStatus" NOT NULL DEFAULT 'DISCOVERED',
  "readinessScore" INTEGER NOT NULL DEFAULT 0,
  "blockers" JSONB NOT NULL,
  "evidence" JSONB NOT NULL,
  "lastScannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SaleAsset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SaleAsset_repoFullName_key" ON "SaleAsset"("repoFullName");
CREATE INDEX "SaleAsset_status_readinessScore_idx" ON "SaleAsset"("status", "readinessScore");

CREATE TABLE "SaleListing" (
  "id" TEXT NOT NULL,
  "saleAssetId" TEXT NOT NULL,
  "marketplace" TEXT NOT NULL DEFAULT 'flippa',
  "status" TEXT NOT NULL DEFAULT 'DRAFT',
  "approvalStatus" TEXT NOT NULL DEFAULT 'PENDING',
  "category" TEXT NOT NULL DEFAULT 'Needs seller classification',
  "title" TEXT NOT NULL,
  "summary" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "askingPrice" INTEGER,
  "currency" TEXT NOT NULL DEFAULT 'USD',
  "monthlyRevenue" DOUBLE PRECISION,
  "monthlyProfit" DOUBLE PRECISION,
  "monthlyTraffic" INTEGER,
  "financialEvidence" JSONB,
  "includedAssets" JSONB NOT NULL,
  "marketplaceUrl" TEXT,
  "approvedAt" TIMESTAMP(3),
  "publishedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SaleListing_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SaleListing_saleAssetId_fkey" FOREIGN KEY ("saleAssetId") REFERENCES "SaleAsset"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "SaleListing_marketplace_status_idx" ON "SaleListing"("marketplace", "status");
CREATE INDEX "SaleListing_approvalStatus_idx" ON "SaleListing"("approvalStatus");

CREATE TABLE "SaleActivity" (
  "id" TEXT NOT NULL,
  "saleAssetId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "detail" JSONB,
  "actor" TEXT NOT NULL DEFAULT 'system',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "SaleActivity_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "SaleActivity_saleAssetId_createdAt_idx" ON "SaleActivity"("saleAssetId", "createdAt");
