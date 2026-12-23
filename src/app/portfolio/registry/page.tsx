import registry from "@/data/registry.json"; import { SnapshotBadge } from "@/components/ui";
export default function Registry(){return(<div><h1>Project Registry</h1><p className="sub">{registry.length} repos. <SnapshotBadge/></p>
<div className="card"><table><thead><tr><th>Repo</th><th>Status</th><th>Language</th><th>Updated</th></tr></thead>
<tbody>{registry.map(r=><tr key={r.name}><td><a href={r.url}>{r.name}</a></td><td><span className="chip" tabIndex={0} data-tip={`Registry status: ${r.status}`}>{r.status}</span></td><td>{r.language??"—"}</td><td>{r.updatedAt.slice(0,10)}</td></tr>)}</tbody></table></div></div>)}
