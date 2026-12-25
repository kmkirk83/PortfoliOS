import registry from "@/data/registry.json";
import { BLOCKERS, NOW_THREE, SNAPSHOT_DATE } from "@/data/mission";
import { SnapshotBadge } from "@/components/ui";
import { CardMenu } from "@/components/nav";
type Repo = (typeof registry)[number];
const chipCls = (s: string) => s.includes("P0") ? "chip p0" : s.includes("P1") ? "chip p1" : s.startsWith("ACTIVE") ? "chip p2" : s.includes("DO NOT") ? "chip red" : "chip";
export default function Overview() {
  const active = registry.filter((r: Repo) => r.status.startsWith("ACTIVE"));
  const byStatus = new Map<string, number>();
  for (const r of registry) byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
  return (<div>
    <h1>Portfolio overview</h1>
    <p className="sub">{registry.length} repositories inventoried 2026-12-22. State verified {SNAPSHOT_DATE}. <SnapshotBadge /></p>
    <h2>NOW three — revenue proof first</h2>
    <div className="grid">{NOW_THREE.map((p) => (
      <div className="card" key={p.name}><h3>{p.name}</h3><p>{p.status}</p>
      <div className="row"><span className={`chip ${p.chip.toLowerCase()}`}>{p.chip}</span><a href={`https://github.com/kmkirk83/${p.repo}`}>{p.repo}</a></div></div>))}
    </div>
    <h2>Live blockers ({BLOCKERS.length})</h2>
    <div className="card"><table><thead><tr><th>Blocker</th><th>Project</th><th>Needs</th><th>Since</th></tr></thead>
      <tbody>{BLOCKERS.map((b) => <tr key={b.title}><td>{b.title}</td><td>{b.project}</td><td>{b.needs}</td><td>{b.since}</td></tr>)}</tbody></table></div>
    <h2>Active projects ({active.length})</h2>
    <div className="grid">{active.map((r: Repo) => (
      <div className="card" key={r.name}><div className="row" style={{marginTop:0}}><h3 style={{margin:0}}><a href={r.url}>{r.name}</a></h3><CardMenu items={[{label:"Open repo",href:r.url,tip:"GitHub repository"},{label:"Mission board",href:"/mission",tip:"Queue tasks"},{label:"Blockers",href:"/system/blockers",tip:"Live blockers"}]} /></div>
      <p>{r.description ?? "No description"}</p>
      <div className="row"><span className={chipCls(r.status)}>{r.status}</span>{r.language && <span className="chip blue">{r.language}</span>}{r.private && <span className="chip">private</span>}</div></div>))}
    </div>
    <h2>Registry status counts</h2>
    <div className="row">{[...byStatus.entries()].map(([s, n]) => <span className="chip" key={s}>{s}: {n}</span>)}</div>
  </div>);
}
