/**
 * PortfolioOS worker: pg-boss queues + schedules. Env-gated on DATABASE_URL.
 * Independently restartable from the dashboard.
 */
import { getBoss, QUEUES, JOB_DEFAULTS } from "../lib/queue";
import { discoverRepositories } from "../lib/controller";
import { scanSalesPortfolio } from "../lib/sales-worker";

async function main() {
  const boss = await getBoss();
  if (!boss) {
    console.log("[worker] DATABASE_URL not set — worker idle (set it to enable queues/schedules).");
    return;
  }
  const concurrency = Number(process.env.WORKER_CONCURRENCY ?? 2);
  await boss.work(QUEUES.discovery, { batchSize: 1 }, async () => {
    const repos = await discoverRepositories();
    console.log(`[discovery] ${repos.length} repositories`);
    return { count: repos.length };
  });
  await boss.work(QUEUES.salesScan, { batchSize: 1 }, async () => {
    const result = await scanSalesPortfolio();
    console.log("[sales-scan]", result);
    return result;
  });
  await boss.work(QUEUES.execution, { batchSize: concurrency }, async (jobs) => {
    for (const job of jobs) console.log("[execution] job", job.id, job.data);
  });
  // Persistent schedules (survive restarts; stored in Postgres by pg-boss).
  await boss.schedule(QUEUES.discovery, "0 9 * * *", {}, { tz: "America/Los_Angeles" });
  await boss.schedule(QUEUES.prioritization, "15 9 * * *", {}, { tz: "America/Los_Angeles" });
  await boss.schedule(QUEUES.repoSync, "0 */6 * * *", {}, { tz: "America/Los_Angeles" });
  await boss.schedule(QUEUES.deploymentMonitor, "*/30 * * * *", {}, { tz: "America/Los_Angeles" });
  await boss.schedule(QUEUES.dailyReport, "30 20 * * *", {}, { tz: "America/Los_Angeles" });
  await boss.schedule(QUEUES.salesScan, "0 10 * * *", {}, { tz: "America/Los_Angeles" });
  console.log("[worker] queues + schedules registered", { ...JOB_DEFAULTS, concurrency });
}
main().catch((e) => { console.error(e); process.exit(1); });
