"use client";
import { useState } from "react";
export default function Settings() {
  const [notif, setNotif] = useState({ gates: true, failures: true, daily: false });
  const T = ({ k, label, tip }: { k: keyof typeof notif; label: string; tip: string }) => (
    <div className="toggle"><span data-tip={tip} tabIndex={0}>{label}</span>
    <button className="btn" data-tip={notif[k] ? "Turn off" : "Turn on"} onClick={() => setNotif({ ...notif, [k]: !notif[k] })}>{notif[k] ? "On" : "Off"}</button></div>);
  return (<div style={{ maxWidth: 760 }}><h1>Account Settings</h1>
    <p className="sub">Production live — database configured; Composio/OAuth env pending.</p>
    <h2>Profile</h2><div className="card">
      <label className="field">Display name<input defaultValue="Poppa Key" /></label>
      <label className="field">GitHub account<input defaultValue="kmkirk83" /></label>
      <label className="field">Timezone<input defaultValue="America/Los_Angeles" /></label></div>
    <h2>Connected accounts</h2><div className="card">
      {[["GitHub","kmkirk83 — connected","green"],["Vercel","kmkirk83s-projects — connected","green"],["Instagram","@mynailstudiovip — connected","green"],["Shopify","CA EBIKES DIRECT (not Nail'd Nails)","yellow"],["Composio","GitHub ACTIVE under poppa-key (ak_ key verified 2026-12-22)","green"]].map(([n,d,s])=>(
      <div className="toggle" key={n}><span data-tip={d} tabIndex={0}><b>{n}</b> — {d}</span><span className={`chip ${s}`}>{s.toUpperCase()}</span></div>))}</div>
    <h2>Notifications</h2><div className="card">
      <T k="gates" label="Gate inbox alerts" tip="Yellow/Red items needing a tap" />
      <T k="failures" label="Failure paging" tip="Failed runs after retry budget" />
      <T k="daily" label="Daily report 20:30 PT" tip="Failures first, successes second" /></div>
    <h2>Appearance</h2><div className="card"><div className="toggle"><span data-tip="Local only, resets on reload">Theme</span>
      <button className="btn" data-tip="Toggle light / dark" onClick={() => document.body.classList.toggle("light")}>Toggle light/dark</button></div></div>
    <h2>API keys</h2><div className="card">
      <p>Keys are never entered or shown here. Credentials live in the Secure Vault / connector store and are referenced by name only (ADR-004).</p>
      {[["Kyzen Gemini key","Set in kyzen-demo Vercel env — live runs verified"],["COMPOSIO_API_KEY","Set ak_ key in Vercel env to enable swarm sessions"],["DATABASE_URL","Configured in production"]].map(([n,d])=>(
      <div className="toggle" key={n}><span data-tip={d} tabIndex={0}><b>{n}</b></span><span className="chip">placeholder</span></div>))}</div>
  </div>);
}
