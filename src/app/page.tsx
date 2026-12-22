import registry from "@/data/registry.json";
type Repo = (typeof registry)[number];
export default function Dashboard() {
  const byStatus = new Map<string, number>();
  for (const r of registry) byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
  const active = registry.filter((r: Repo) => r.status.startsWith("ACTIVE"));
  return (
    <div>
      <h1>Portfolio overview</h1>
      <p>{registry.length} repositories inventoried 2026-12-22 (bundled snapshot; live DB sync pending DATABASE_URL).</p>
      <section>
        <h2>Status counts</h2>
        <ul>{[...byStatus.entries()].map(([s, n]) => <li key={s}>{s}: {n}</li>)}</ul>
      </section>
      <section>
        <h2>Active projects</h2>
        <table>
          <thead><tr><th>Repo</th><th>Status</th><th>Language</th><th>Description</th></tr></thead>
          <tbody>
            {active.map((r: Repo) => (
              <tr key={r.name}>
                <td><a href={r.url} style={{ color: "#7ee787" }}>{r.name}</a></td>
                <td>{r.status}</td><td>{r.language ?? "—"}</td><td>{r.description ?? ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p>Governance: PROJECT_REGISTRY.md · GLOBAL_EXECUTION_QUEUE.md · BLOCKERS.md in repo root.</p>
    </div>
  );
}
