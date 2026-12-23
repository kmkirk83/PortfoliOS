import { PROVIDERS, configuredProviders, signIn } from "@/auth";
export default function SignIn() {
  const on = new Set(configuredProviders().map((p) => p.id));
  return (<div style={{ maxWidth: 460, margin: "6vh auto" }}>
    <h1>Sign in</h1>
    <p className="sub">OAuth via Auth.js. Providers activate only when their client ID/secret env vars are set — unconfigured providers are shown honestly, not faked.</p>
    <div className="card">
      {PROVIDERS.map((p) => on.has(p.id) ? (
        <form key={p.id} action={async () => { "use server"; await signIn(p.id, { redirectTo: "/" }); }} style={{ marginBottom: 10 }}>
          <button className="btn primary" style={{ width: "100%" }} data-tip={`Sign in with ${p.label}`}>Continue with {p.label}</button>
        </form>) : (
        <button key={p.id} className="btn" disabled style={{ width: "100%", marginBottom: 10 }}
          data-tip={`Not configured — set ${p.env.join(" + ")} in Vercel env`}>{p.label} — not configured</button>))}
      {on.size === 0 && <p>No providers configured yet. Add env vars (see .env.example) and redeploy. Dashboard remains snapshot/read-only meanwhile.</p>}
    </div>
  </div>);
}
