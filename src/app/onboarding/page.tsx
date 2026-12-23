"use client";
import { useState } from "react";
import { AGENTS } from "@/data/mission";
const STEPS = ["Welcome", "Connect accounts", "First project", "Agent roles", "Gates", "Finish"];
export default function Onboarding() {
  const [step, setStep] = useState(0); const [roles, setRoles] = useState<string[]>(AGENTS.map((a) => a.name));
  const [proj, setProj] = useState({ name: "", repo: "", stack: "Next.js + TypeScript", priority: "P1" });
  const next = () => setStep(Math.min(step + 1, STEPS.length - 1)); const back = () => setStep(Math.max(step - 1, 0));
  return (<div style={{ maxWidth: 720 }}>
    <h1>Onboarding</h1><p className="sub">Guided setup. Local state only — nothing is saved server-side in snapshot mode.</p>
    <div className="progress" data-tip={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}><div style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
    <div className="steps-dots">{STEPS.map((s, i) => <span key={s} className={i <= step ? "on" : ""} data-tip={s} tabIndex={0} />)}</div>
    <div className="card step" key={step} style={{ marginTop: 18 }}>
      {step === 0 && <><h3>Welcome to Mission Control</h3><p>One queue, five agent roles, verification gates. Agents propose and execute; the system verifies; you touch gates only. Doctrine: limit NOW to three products and finish them.</p></>}
      {step === 1 && <><h3>Connect GitHub + Vercel</h3><p>GitHub (kmkirk83) and Vercel (kmkirk83s-projects) are already connected via connectors. Workflow-file writes 403 through the GitHub App — those route through browser edit. Composio GitHub is connected (ak_ key verified 2026-12-22); set COMPOSIO_API_KEY in Vercel to enable swarm sessions.</p>
        <div className="row"><span className="chip green" tabIndex={0} data-tip="Connector verified">GitHub connected</span><span className="chip green" tabIndex={0} data-tip="Connector verified">Vercel connected</span><span className="chip green" tabIndex={0} data-tip="GitHub ACTIVE under poppa-key">Composio connected</span></div></>}
      {step === 2 && <><h3>Add your first project</h3>
        <label className="field">Name<input value={proj.name} onChange={(e) => setProj({ ...proj, name: e.target.value })} placeholder="e.g. Kyzen" /></label>
        <label className="field">Repo<input value={proj.repo} onChange={(e) => setProj({ ...proj, repo: e.target.value })} placeholder="kmkirk83/kyzen" /></label>
        <label className="field">Stack<select value={proj.stack} onChange={(e) => setProj({ ...proj, stack: e.target.value })}><option>Next.js + TypeScript</option><option>Shopify</option><option>Expo / React Native</option><option>Other</option></select></label>
        <label className="field">Priority<select value={proj.priority} onChange={(e) => setProj({ ...proj, priority: e.target.value })}><option>P0</option><option>P1</option><option>P2</option><option>P3</option></select></label></>}
      {step === 3 && <><h3>Pick agent roles</h3>{AGENTS.map((a) => (
        <div className="toggle" key={a.name}><span data-tip={a.job} tabIndex={0}><b>{a.name}</b> — {a.job}</span>
        <button className="btn" data-tip={roles.includes(a.name) ? "Disable role" : "Enable role"} onClick={() => setRoles(roles.includes(a.name) ? roles.filter((r) => r !== a.name) : [...roles, a.name])}>{roles.includes(a.name) ? "On" : "Off"}</button></div>))}</>}
      {step === 4 && <><h3>Gates explained</h3>
        <p><span className="chip green">GREEN</span> Autonomous — scouting, PRs, docs. Reported after.</p>
        <p><span className="chip yellow">YELLOW</span> Approval card — GitHub writes, deploys, schema.</p>
        <p><span className="chip red">RED</span> Operator only — credentials, billing, publishing, archives.</p>
        <p>Hard gates: no direct main pushes; merge needs green CI + Verifier + preview QA; security gates outrank queue order.</p></>}
      {step === 5 && <><h3>Finish</h3><p>Project: <b>{proj.name || "(skipped)"}</b> {proj.repo && `(${proj.repo})`} · {proj.stack} · {proj.priority}. Roles enabled: {roles.join(", ") || "none"}.</p>
        <p>Snapshot honesty: this wizard kept everything in local state. Persistence arrives with Postgres + auth; until then governance Markdown is the source of truth.</p>
        <div className="row"><a className="btn primary" href="/mission" data-tip="Open the mission board">Go to Mission Board</a></div></>}
    </div>
    <div className="row" style={{ marginTop: 16 }}>
      <button className="btn" onClick={back} disabled={step === 0} data-tip="Previous step">← Back</button>
      {step < STEPS.length - 1 && <button className="btn" onClick={next} data-tip="Skip this step">Skip</button>}
      {step < STEPS.length - 1 && <button className="btn primary" onClick={next} data-tip="Next step">Next →</button>}
    </div>
  </div>);
}
