import { AGENTS } from "@/data/mission"; import { SnapshotBadge } from "@/components/ui";
export default function Roles(){return(<div><h1>Role Definitions</h1><p className="sub">Roles are data (AgentConfig), not code. <SnapshotBadge/></p>
<div className="grid">{AGENTS.map(a=><div className="card" key={a.name}><h3>{a.name}</h3><p>{a.job}</p><p><b>Writes:</b> {a.writes}</p><p><b>Concurrency:</b> {a.concurrency}</p></div>)}</div></div>)}
