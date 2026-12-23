import { describe, expect, it } from "vitest";
import { assessSaleCandidate, makeListingDraft, assessListingCompleteness } from "../src/lib/sales";
const repo = { name: "demo-app", url: "https://github.com/kmkirk83/demo-app", language: "TypeScript", private: false, description: "Demo product", updatedAt: "2026-12-22T00:00:00Z", status: "UNTRIAGED" } as const;
describe("sales engine", () => {
  it("creates a conservative candidate and records evidence gaps", () => {
    const candidate = assessSaleCandidate(repo);
    expect(candidate?.readinessScore).toBe(20);
    expect(candidate?.blockers.length).toBeGreaterThan(0);
  });
  it("never invents price or financial metrics in a draft", () => {
    const candidate = assessSaleCandidate(repo)!;
    const draft = makeListingDraft(candidate);
    expect(draft.askingPrice).toBeNull();
    expect(draft.description).toContain("have not been independently verified");
  });
  it("requires every material evidence gate", () => {
    const result = assessListingCompleteness({ ownershipVerified: true });
    expect(result.filter(x => !x.complete)).toHaveLength(5);
  });
  it("carries the immutable GitHub repo id as asset identity", () => {
    expect(assessSaleCandidate({ ...repo, id: 12345 })?.githubRepoId).toBe(12345);
    expect(assessSaleCandidate(repo)?.githubRepoId).toBeNull();
  });
  it("excludes the control plane from its own sale pipeline", () => {
    expect(assessSaleCandidate({ ...repo, name: "PortfoliOS" })).toBeNull();
  });
});
