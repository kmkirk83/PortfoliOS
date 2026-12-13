import express from "express";
import pg from "pg";
import { setTimeout as sleep } from "node:timers/promises";

const app = express();
app.use(express.json({ limit: "256kb" }));
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === "disable" ? false : { rejectUnauthorized: false } });
const required = ["DATABASE_URL", "GITHUB_TOKEN", "GITHUB_OWNER"];
const missing = required.filter(k => !process.env[k]);
const port = Number(process.env.PORT || 8080);
const api = "https://api.github.com";
const headers = () => ({ Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" });

app.get("/health", async (_req,res) => {
  if (missing.length) return res.status(503).json({ ok:false, missing });
  try { await pool.query("SELECT 1"); res.json({ ok:true, database:"connected", service:"portfolios-control-plane" }); }
  catch { res.status(503).json({ ok:false, database:"unavailable" }); }
});
app.get("/api/status", async (_req,res) => {
  const { rows } = await pool.query("SELECT status,count(*)::int AS count FROM jobs GROUP BY status");
  res.json({ counts: rows, missing_configuration: missing });
});
app.post("/api/repositories/sync", async (_req,res) => {
  if (missing.length) return res.status(503).json({ error:"Missing configuration", missing });
  try {
    let page=1, total=0;
    while (true) {
      const response=await fetch(`${api}/user/repos?affiliation=owner,collaborator,organization_member&per_page=100&page=${page}&sort=updated`,{headers:headers()});
      if (!response.ok) throw new Error(`GitHub discovery failed: ${response.status}`);
      const repos=await response.json();
      for (const repo of repos) {
        await pool.query(`INSERT INTO repositories(full_name,default_branch) VALUES($1,$2)
          ON CONFLICT(full_name) DO UPDATE SET default_branch=EXCLUDED.default_branch,updated_at=now()`,[repo.full_name,repo.default_branch]);
        total++;
      }
      if (repos.length<100) break;
      page++;
    }
    res.json({ discovered:total });
  } catch(e) { res.status(502).json({error:e.message}); }
});
app.post("/api/jobs", async (req,res) => {
  const { repository, kind="completion", priority=100, payload={} }=req.body||{};
  if (!repository || !/^[\w.-]+\/[\w.-]+$/.test(repository)) return res.status(400).json({error:"repository must be owner/name"});
  const found=await pool.query("SELECT full_name FROM repositories WHERE full_name=$1 AND enabled=true",[repository]);
  if (!found.rowCount) return res.status(404).json({error:"Repository is not in the enabled inventory. Sync first."});
  const {rows}=await pool.query("INSERT INTO jobs(repository_full_name,kind,priority,payload) VALUES($1,$2,$3,$4) RETURNING *",[repository,kind,priority,payload]);
  res.status(201).json(rows[0]);
});
app.get("/api/jobs", async (req,res) => {
  const limit=Math.min(Number(req.query.limit||50),200);
  const {rows}=await pool.query("SELECT * FROM jobs ORDER BY created_at DESC LIMIT $1",[limit]);
  res.json(rows);
});
async function dispatchQueued() {
  if (missing.length) return;
  const {rows}=await pool.query(`SELECT j.* FROM jobs j WHERE j.status='queued' ORDER BY priority,created_at LIMIT 5 FOR UPDATE SKIP LOCKED`);
  for (const job of rows) {
    try {
      const r=await fetch(`${api}/repos/${process.env.GITHUB_OWNER}/PortfoliOS/actions/workflows/engineering-worker.yml/dispatches`,{
        method:"POST",headers:headers(),body:JSON.stringify({ref:"main",inputs:{job_id:String(job.id),repository:job.repository_full_name,task:job.kind}})
      });
      if (!r.ok) throw new Error(`workflow dispatch failed: ${r.status}`);
      await pool.query("UPDATE jobs SET status='dispatched',attempts=attempts+1,updated_at=now() WHERE id=$1",[job.id]);
      await pool.query("INSERT INTO execution_events(job_id,event_type) VALUES($1,'dispatched')",[job.id]);
    } catch(e) { await pool.query("UPDATE jobs SET status='failed',error=$2,updated_at=now(),finished_at=now() WHERE id=$1",[job.id,e.message]); }
  }
}
app.post("/api/jobs/:id/events", async (req,res) => {
  const {event_type,details={}}=req.body||{};
  const allowed=["started","succeeded","failed","blocked"];
  if (!allowed.includes(event_type)) return res.status(400).json({error:"Invalid event_type"});
  const status=event_type==="started"?"running":event_type;
  const {rows}=await pool.query("UPDATE jobs SET status=$2,result=CASE WHEN $2 IN ('succeeded','blocked') THEN $3::jsonb ELSE result END,error=CASE WHEN $2='failed' THEN $4 ELSE error END,started_at=CASE WHEN $2='running' THEN now() ELSE started_at END,finished_at=CASE WHEN $2 IN ('succeeded','failed','blocked') THEN now() ELSE finished_at END,updated_at=now() WHERE id=$1 RETURNING id",[req.params.id,status,JSON.stringify(details),details.error||null]);
  if (!rows.length) return res.status(404).json({error:"Job not found"});
  await pool.query("INSERT INTO execution_events(job_id,event_type,details) VALUES($1,$2,$3)",[req.params.id,event_type,details]);
  res.json({ok:true,id:rows[0].id,status});
});
app.listen(port,()=>console.log(`PortfoliOS control plane listening on ${port}`));
if (!missing.length) { await sleep(1000); setInterval(()=>dispatchQueued().catch(e=>console.error("dispatcher",e.message)),10000); }
