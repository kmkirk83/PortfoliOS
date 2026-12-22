import { describe, expect, it } from "vitest";
import { priorityScore, rankProjects } from "../src/lib/priority";
const base = { status: "ACTIVE", revenuePotential: 5, timeToMarketWeeks: 4, progressPct: 50, operationalRisk: 3 };
describe("priorityScore", () => {
  it("boosts blocked projects above active ones", () => {
    expect(priorityScore({ ...base, status: "BLOCKED" })).toBeGreaterThan(priorityScore(base));
  });
  it("rewards near-launch progress", () => {
    expect(priorityScore({ ...base, progressPct: 90 })).toBeGreaterThan(priorityScore(base));
  });
  it("ranks highest first without mutating input", () => {
    const input = [base, { ...base, revenuePotential: 10 }];
    const ranked = rankProjects(input);
    expect(ranked[0].revenuePotential).toBe(10);
    expect(input[0].revenuePotential).toBe(5);
  });
});
