import registry from "@/data/registry.json";

export type SaleCandidate = {
  name: string; repoFullName: string; githubRepoId: number | null; repoUrl: string; description: string | null;
  language: string | null; isPrivate: boolean; readinessScore: number;
  blockers: string[]; evidence: Record<string, unknown>;
};

const EXCLUDED = new Set(["PortfoliOS", "kmkirk83", "fork", "CartVerity"]);
export type SaleRepoInput = { id?: number; name: string; fullName?: string; url: string; language: string | null; private: boolean; description: string | null; updatedAt: string; status?: string; isFork?: boolean; archived?: boolean; source?: string };
export function assessSaleCandidate(repo: SaleRepoInput): SaleCandidate | null {
  if (EXCLUDED.has(repo.name) || repo.isFork || repo.archived || repo.status?.includes("DUPLICATE") || repo.status?.includes("ARCHIVED")) return null;
  const blockers = [
    "Ownership and transferable intellectual-property rights have not been verified.",
    "Revenue, profit, and customer metrics have not been supplied or independently verified.",
    "Traffic and analytics evidence have not been supplied or independently verified.",
    "Production deployment and live demo have not been verified.",
    "Build, test, security, and dependency health have not been independently checked.",
    "Transferability of domains, hosting, third-party licenses, and vendor accounts must be confirmed."
  ];
  let score = 0;
  if (repo.description?.trim()) score += 10;
  if (repo.language) score += 5;
  if (!repo.private) score += 5;
  return {
    name: repo.name, repoFullName: repo.fullName ?? `kmkirk83/${repo.name}`, githubRepoId: typeof repo.id === "number" ? repo.id : null, repoUrl: repo.url,
    description: repo.description ?? null, language: repo.language ?? null,
    isPrivate: repo.private, readinessScore: score, blockers,
    evidence: { source: repo.source ?? "GitHub portfolio registry snapshot", registryUpdatedAt: repo.updatedAt,
      revenueStatus: "unverified", trafficStatus: "unverified", deploymentStatus: "unverified",
      qaStatus: "unverified", ownershipStatus: "requires seller attestation" }
  };
}
export function makeListingDraft(candidate: SaleCandidate) {
  const title = `${candidate.name} — ${candidate.description ? "Digital Product" : "Software Asset"}`;
  const summary = candidate.description ?? `${candidate.name} is a software project available for buyer evaluation.`;
  const description = [
    `## Overview\n${summary}`,
    "## Included in the sale\nSubject to seller confirmation: source code, repository history, project documentation, and any specifically identified transferable assets.",
    "## Current verification status\nThis is a preliminary project/concept draft. Revenue, profit, traffic, customers, production status, test results, security posture, and transferability have not been independently verified. No financial or performance claims are being made.",
    "## Buyer due diligence\nA buyer should review the source repository, dependencies, license obligations, deployment requirements, third-party services, and any transfer restrictions before making an offer.",
    `## Source\n${candidate.repoUrl}`
  ].join("\n\n");
  return { title, summary, description, category: "Needs seller classification",
    includedAssets: ["Source code (subject to ownership and license verification)", "Repository history", "Documentation available in repository"],
    askingPrice: null as number | null };
}
export function assessListingCompleteness(input: { ownershipVerified?: boolean; revenueEvidence?: boolean; trafficEvidence?: boolean; deploymentVerified?: boolean; qaVerified?: boolean; transferabilityVerified?: boolean }) {
  return [
    ["Ownership / IP rights", input.ownershipVerified],
    ["Financial evidence", input.revenueEvidence],
    ["Traffic evidence", input.trafficEvidence],
    ["Production deployment", input.deploymentVerified],
    ["Build, tests and security", input.qaVerified],
    ["Transferability and third-party licenses", input.transferabilityVerified]
  ].map(([label, value]) => ({ label, complete: value === true }));
}
