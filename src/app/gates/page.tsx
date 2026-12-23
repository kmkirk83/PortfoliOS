import { GATES } from "@/data/mission";
import { GateChip, SnapshotBadge } from "@/components/ui";
export default function Gates() {
  return (<div>
    <h1>Gate Inbox</h1>
    <p className="sub">Exactly what needs the operator, nothing else. If it is not here, the swarm handled it. <SnapshotBadge /></p>
    <div className="grid">{GATES.map((g) => (
      <div className="card" key={g.cls}><h3>{g.label}</h3><p>{g.desc}</p>
      {g.items.map((i) => <div className="row" key={i}><GateChip gate={g.cls} /><span style={{ fontSize: 13 }}>{i}</span></div>)}
      </div>))}
    </div>
    <h2>Hard gates</h2>
    <div className="card"><p>No direct pushes to main. Merge = green CI on exact SHA + Verifier pass + preview QA. Recorded security gates outrank queue order (Kyzen PR #79 demo login). Schema changes: inspect → idempotent DDL → re-inspect. Claims use verified numbers only. A tap is not execution — verify the commit landed.</p></div>
  </div>);
}
