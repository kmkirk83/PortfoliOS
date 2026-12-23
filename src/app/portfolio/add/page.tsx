"use client";
import { useState } from "react";
export default function AddProject() {
  const [f, setF] = useState({ name: "", repo: "", stack: "Next.js + TypeScript", priority: "P1" }); const [added, setAdded] = useState<string[]>([]);
  return (<div style={{ maxWidth: 640 }}><h1>Add project</h1>
    <p className="sub">Registers into local state only in snapshot mode — add the row to PROJECT_REGISTRY.md to persist.</p>
    <div className="card">
      <label className="field">Name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Project name" /></label>
      <label className="field">Repo<input value={f.repo} onChange={(e) => setF({ ...f, repo: e.target.value })} placeholder="kmkirk83/repo" /></label>
      <label className="field">Stack<select value={f.stack} onChange={(e) => setF({ ...f, stack: e.target.value })}><option>Next.js + TypeScript</option><option>Shopify</option><option>Expo / React Native</option><option>Other</option></select></label>
      <label className="field">Priority<select value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}><option>P0</option><option>P1</option><option>P2</option><option>P3</option></select></label>
      <button className="btn primary" data-tip="Add to local list (not persisted)" disabled={!f.name} onClick={() => { setAdded([...added, `${f.name} · ${f.repo || "no repo"} · ${f.stack} · ${f.priority}`]); setF({ ...f, name: "", repo: "" }); }}>Add project</button>
    </div>
    {added.length > 0 && <><h2>Added this session (local)</h2><div className="grid">{added.map((a) => <div className="card" key={a}><p>{a}</p></div>)}</div></>}
  </div>);
}
