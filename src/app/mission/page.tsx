import { TASKS, type TaskState } from "@/data/mission";
import { GateChip, SnapshotBadge } from "@/components/ui";
const COLS: { state: TaskState; label: string }[] = [
  { state: "queued", label: "Queued" }, { state: "running", label: "Running" },
  { state: "verifying", label: "Verifying" }, { state: "blocked", label: "Blocked" }, { state: "done", label: "Done" },
];
export default function Mission() {
  return (<div>
    <h1>Mission Board</h1>
    <p className="sub">Global execution queue by lifecycle. Queue order is law; blocked tops spawn prep work, never idle. <SnapshotBadge /></p>
    <div className="board">{COLS.map((c) => {
      const tasks = TASKS.filter((t) => t.state === c.state);
      return (<div className="col" key={c.state}><h3>{c.label} · {tasks.length}</h3>
        {tasks.map((t) => (<div className={`task ${t.state}`} key={t.id}>
          <h4>#{t.id} {t.title}</h4><p>{t.project} · {t.owner}</p>
          {t.evidence && <p>{t.evidence}</p>}
          <div className="row"><GateChip gate={t.gate} /></div></div>))}
        {tasks.length === 0 && <p className="sub">Empty</p>}
      </div>); })}
    </div>
  </div>);
}
