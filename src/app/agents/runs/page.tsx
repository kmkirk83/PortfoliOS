import { SnapshotBadge } from "@/components/ui";
const RUNS=[["2026-12-22","Engineer","Kyzen PR #80 OPENAI_BASE_URL","verifying"],["2026-12-22","Scout","Toolkit audit + Composio 401 root cause","done"],["2026-12-22","Chief","Mission Control design","done"],["2026-12-22","Hardener","EvaluationRun schema drift fix","done"],["2026-12-22","Engineer","Mission Control GUI","running"]];
export default function Runs(){return(<div><h1>Agent Runs</h1><p className="sub">Recent swarm runs. <SnapshotBadge/></p>
<div className="card"><table><thead><tr><th>Date</th><th>Role</th><th>Run</th><th>State</th></tr></thead>
<tbody>{RUNS.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{j===3?<span className="chip blue" tabIndex={0} data-tip={`Run state: ${c}`}>{c}</span>:c}</td>)}</tr>)}</tbody></table></div></div>)}
