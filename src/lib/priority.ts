export interface ScorableProject {
  status: string;
  revenuePotential: number; // 0-10
  timeToMarketWeeks: number;
  progressPct: number; // 0-100
  operationalRisk: number; // 0-10
}
/** Higher is more urgent. Broken/blocked and near-launch revenue work wins. */
export function priorityScore(p: ScorableProject): number {
  const statusBoost = p.status === "BLOCKED" ? 50 : p.status === "ACTIVE" ? 20 : 0;
  const launchProximity = p.progressPct >= 80 ? 25 : p.progressPct / 4;
  const speed = Math.max(0, 20 - p.timeToMarketWeeks * 2);
  return statusBoost + p.revenuePotential * 4 + launchProximity + speed - p.operationalRisk * 2;
}
export function rankProjects<T extends ScorableProject>(projects: T[]): T[] {
  return [...projects].sort((a, b) => priorityScore(b) - priorityScore(a));
}
