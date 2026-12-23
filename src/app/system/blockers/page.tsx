import { BLOCKERS } from "@/data/mission"; import { SnapshotBadge } from "@/components/ui";
export default function Blockers(){return(<div><h1>Blockers</h1><p className="sub">Each blocker names who unblocks it. <SnapshotBadge/></p>
<div className="grid">{BLOCKERS.map(b=><div className="card" key={b.title}><h3>{b.project}</h3><p>{b.title}</p><p><b>Needs:</b> {b.needs}</p><div className="row"><span className="chip red" tabIndex={0} data-tip={`Blocked since ${b.since}`}>since {b.since}</span></div></div>)}</div></div>)}
