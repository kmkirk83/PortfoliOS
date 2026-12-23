import { TASKS } from "@/data/mission"; import { GateChip, SnapshotBadge } from "@/components/ui";
export default function Queue(){return(<div><h1>Execution Queue</h1><p className="sub">Ranked; top item is next. <SnapshotBadge/></p>
<div className="card"><table><thead><tr><th>#</th><th>Project</th><th>Task</th><th>Owner</th><th>State</th><th>Gate</th></tr></thead>
<tbody>{TASKS.map(t=><tr key={t.id}><td>{t.id}</td><td>{t.project}</td><td>{t.title}</td><td>{t.owner}</td><td><span className="chip blue" tabIndex={0} data-tip={`Lifecycle state: ${t.state}`}>{t.state}</span></td><td><GateChip gate={t.gate}/></td></tr>)}</tbody></table></div></div>)}
