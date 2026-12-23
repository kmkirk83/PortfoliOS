"use client";
import { useEffect, useState } from "react";
import { AGENTS } from "@/data/mission";
export default function Agents() {
  const [off, setOff] = useState<Record<string, boolean>>({});
  const [comp, setComp] = useState<string>("Checking Composio…");
  useEffect(() => {
    fetch("/api/composio/state").then((r) => r.json()).then((d) => {
      if (!d.configured) setComp("Composio: not configured in this deployment (COMPOSIO_API_KEY unset)");
      else {
        const gh = (d.toolkits || []).find((t: { slug: string }) => t.slug === "github");
        setComp(gh?.connected ? `Composio: GitHub connected (${gh.status || "ACTIVE"}) under ${d.userId} — swarm sessions live` : "Composio: configured, GitHub not connected");
      }
    }).catch(() => setComp("Composio: state check failed"));
  }, []);
  return (<div>
    <h1>Swarm Roster</h1>
    <p className="sub"><span className="chip blue" tabIndex={0} data-tip="Live from /api/composio/state">{comp}</span></p>
    <p className="sub">One agent = one role = one task. Kill switch is UI state in snapshot mode; it binds to AgentConfig.disabled once Postgres lands.</p>
    <div className="grid">{AGENTS.map((a) => {
      const disabled = !!off[a.name];
      return (<div className="card" key={a.name} style={disabled ? { opacity: 0.55 } : undefined}>
        <h3><span className={`dot ${disabled ? "off" : a.status}`} /> {a.name}</h3>
        <p>{a.job}</p><p><b>Writes:</b> {a.writes}</p><p><b>Concurrency:</b> {a.concurrency}</p>
        <p><b>Assignment:</b> {disabled ? "— killed —" : a.assignment}</p>
        <div className="row"><span className="chip blue">{disabled ? "DISABLED" : a.status.toUpperCase()}</span>
        <button className={`kill ${disabled ? "on" : ""}`} onClick={() => setOff({ ...off, [a.name]: !disabled })}>{disabled ? "Re-enable" : "Kill switch"}</button></div>
      </div>); })}
    </div>
  </div>);
}
