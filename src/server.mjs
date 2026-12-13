import http from "node:http";
import { timingSafeEqual } from "node:crypto";
import { pool } from "./db.mjs";

const port = Number(process.env.PORT || 8080);
const maxBodyBytes = 64 * 1024;

function authorized(req, secret) {
  const supplied = req.headers.authorization?.replace(/^Bearer\s+/i, "") || "";
  if (!secret || supplied.length !== secret.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(secret));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > maxBodyBytes) throw Object.assign(new Error("Request body too large"), { status: 413 });
  }
  if (!raw) return {};
  try { return JSON.parse(raw); }
  catch { throw Object.assign(new Error("Invalid JSON"), { status: 400 }); }
}

function send(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

    if (req.method === "GET" && url.pathname === "/healthz") {
      await pool.query("SELECT 1");
      return send(res, 200, { ok: true, service: "portfolios-control-plane", database: "connected" });
    }

    if (req.method === "POST" && url.pathname === "/api/runs") {
      if (!authorized(req, process.env.CONTROL_TOKEN)) return send(res, 401, { error: "Unauthorized" });
      const body = await readJson(req);
      const trigger = typeof body.trigger === "string" ? body.trigger.slice(0, 80) : "manual";
      const scope = body.scope && typeof body.scope === "object" && !Array.isArray(body.scope) ? body.scope : {};
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const run = await client.query(
          "INSERT INTO portfolio_runs (trigger, scope) VALUES ($1, $2) RETURNING id, status, created_at",
          [trigger, JSON.stringify(scope)]
        );
        const job = await client.query(
          "INSERT INTO portfolio_jobs (run_id, kind, payload) VALUES ($1, 'portfolio_scan', $2) RETURNING id, status",
          [run.rows[0].id, JSON.stringify({ scope })]
        );
        await client.query("COMMIT");
        return send(res, 202, { run: run.rows[0], job: job.rows[0] });
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally { client.release(); }
    }

    if (req.method === "POST" && url.pathname === "/api/jobs/claim") {
      if (!authorized(req, process.env.WORKER_TOKEN)) return send(res, 401, { error: "Unauthorized" });
      const body = await readJson(req);
      const worker = typeof body.worker === "string" ? body.worker.slice(0, 120) : "github-actions";
      const leaseSeconds = Math.min(Math.max(Number(body.lease_seconds) || 900, 60), 3600);
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const claimed = await client.query(`
          WITH candidate AS (
            SELECT id FROM portfolio_jobs
            WHERE available_at <= NOW()
              AND (status = 'queued' OR (status = 'leased' AND lease_expires_at < NOW()))
              AND attempts < max_attempts
            ORDER BY available_at, id
            FOR UPDATE SKIP LOCKED LIMIT 1
          )
          UPDATE portfolio_jobs j
          SET status = 'leased', attempts = attempts + 1, lease_owner = $1,
              lease_expires_at = NOW() + ($2 * INTERVAL '1 second'), updated_at = NOW()
          FROM candidate WHERE j.id = candidate.id
          RETURNING j.*
        `, [worker, leaseSeconds]);
        if (!claimed.rowCount) { await client.query("COMMIT"); return send(res, 200, { job: null }); }
        await client.query("UPDATE portfolio_runs SET status='running', started_at=COALESCE(started_at,NOW()) WHERE id=$1", [claimed.rows[0].run_id]);
        await client.query("COMMIT");
        return send(res, 200, { job: claimed.rows[0] });
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally { client.release(); }
    }

    const finish = url.pathname.match(/^\/api\/jobs\/(\d+)\/(complete|fail)$/);
    if (req.method === "POST" && finish) {
      if (!authorized(req, process.env.WORKER_TOKEN)) return send(res, 401, { error: "Unauthorized" });
      const body = await readJson(req);
      const jobId = Number(finish[1]);
      const isFailure = finish[2] === "fail";
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const updated = await client.query(
          `UPDATE portfolio_jobs SET status=$2, result=$3, last_error=$4, lease_owner=NULL,
             lease_expires_at=NULL, updated_at=NOW()
           WHERE id=$1 AND status='leased' RETURNING run_id`,
          [jobId, isFailure ? "failed" : "completed", JSON.stringify(body.result || {}), isFailure ? String(body.error || "Worker failed").slice(0, 4000) : null]
        );
        if (!updated.rowCount) { await client.query("ROLLBACK"); return send(res, 409, { error: "Job is not currently leased" }); }
        const runId = updated.rows[0].run_id;
        const pending = await client.query("SELECT COUNT(*)::int AS count FROM portfolio_jobs WHERE run_id=$1 AND status IN ('queued','leased')", [runId]);
        if (pending.rows[0].count === 0) {
          const failed = await client.query("SELECT COUNT(*)::int AS count FROM portfolio_jobs WHERE run_id=$1 AND status='failed'", [runId]);
          await client.query("UPDATE portfolio_runs SET status=$2, summary=$3, finished_at=NOW() WHERE id=$1",
            [runId, Number(failed.rows[0].count) ? "failed" : "completed", JSON.stringify({ failed_jobs: Number(failed.rows[0].count) })]);
        }
        await client.query("COMMIT");
        return send(res, 200, { ok: true, run_id: runId });
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally { client.release(); }
    }

    return send(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: error.message }));
    return send(res, error.status || 500, { error: error.status ? error.message : "Internal server error" });
  }
});

server.listen(port, "0.0.0.0", () => console.log(`PortfoliOS control plane listening on ${port}`));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, async () => {
  server.close();
  await pool.end();
  process.exit(0);
});
