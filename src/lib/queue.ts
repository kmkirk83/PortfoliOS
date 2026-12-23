import PgBoss from "pg-boss";
export const QUEUES = {
  discovery: "portfolio.discovery",
  prioritization: "portfolio.prioritization",
  execution: "portfolio.execution",
  repoSync: "portfolio.repo-sync",
  deploymentMonitor: "portfolio.deployment-monitor",
  dailyReport: "portfolio.daily-report",
  salesScan: "portfolio.sales-scan",
} as const;
let boss: PgBoss | null = null;
/** Env-gated: returns null without DATABASE_URL so dashboard runs DB-free. */
export async function getBoss(): Promise<PgBoss | null> {
  if (!process.env.DATABASE_URL) return null;
  if (!boss) {
    boss = new PgBoss({ connectionString: process.env.DATABASE_URL });
    boss.on("error", (e) => console.error("[pg-boss]", e));
    await boss.start();
    for (const q of Object.values(QUEUES)) await boss.createQueue(q);
  }
  return boss;
}
export const JOB_DEFAULTS = {
  retryLimit: 3,
  retryBackoff: true, // exponential
  expireInSeconds: 3600,
} as const;
