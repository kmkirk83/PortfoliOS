"use client";
import { useCallback, useEffect, useState } from "react";
import ListingEditor from "./listing-editor";
type Listing = { id: string; title: string; summary: string; description: string; category: string; status: string; approvalStatus: string; askingPrice: number | null; monthlyRevenue: number | null; monthlyProfit: number | null; monthlyTraffic: number | null; financialEvidence: string[] | null; marketplace: string; revision: number };
type Asset = { id: string; name: string; repoFullName: string; repoUrl: string; readinessScore: number; blockers: string[]; status: string; inventoryStatus?: string; listings: Listing[] };
export default function SalesPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("Checking owner access…");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => {
    const session = await fetch("/api/sales/session", { cache: "no-store" }).then(r => r.json());
    setAuthorized(Boolean(session.authorized));
    if (!session.authorized) { setMessage("Sign in to access the private sales pipeline."); return; }
    const res = await fetch("/api/sales", { cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { setAuthorized(false); setAssets([]); setEnabled(false); setMessage("Sign in to access the private sales pipeline."); return; }
    if (!res.ok) { setMessage(data.error ?? `Sales pipeline request failed (${res.status}).`); return; }
    setEnabled(Boolean(data.enabled)); setAssets(data.assets ?? []);
    setMessage(data.message ?? `${data.assets?.length ?? 0} sale assets in the pipeline.`);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    try {
      const res = await fetch("/api/sales/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Sign-in failed.");
      setPassword(""); await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Sign-in failed."); } finally { setBusy(false); }
  }
  async function logout() {
    await fetch("/api/sales/session", { method: "DELETE" }); setAuthorized(false); setAssets([]); setMessage("Signed out.");
  }
  async function scan() {
    setBusy(true); setMessage("Scanning portfolio registry and preparing sale drafts…");
    try { const res = await fetch("/api/sales/scan", { method: "POST" }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Scan failed"); setMessage(`Scan complete: ${data.scanned} projects evaluated. No listings were published.`); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Scan failed"); } finally { setBusy(false); }
  }
  async function approve(listing: Listing) {
    setBusy(true);
    try { const res = await fetch(`/api/sales/${listing.id}/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ expectedRevision: listing.revision }) }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Approval failed"); setMessage(data.message); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Approval failed"); } finally { setBusy(false); }
  }
  async function withdraw(id: string) {
    setBusy(true);
    try { const res = await fetch(`/api/sales/${id}/withdraw`, { method: "POST" }); const data = await res.json(); if (!res.ok) throw new Error(data.error ?? "Withdraw failed"); setMessage(data.message); await refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Withdraw failed"); } finally { setBusy(false); }
  }
  return <div style={{ maxWidth: 1100, margin: "0 auto" }}>
    <p style={{ color: "#8b949e", textTransform: "uppercase", letterSpacing: 2, fontSize: 12 }}>PortfolioOS / Commercialization</p>
    <h1 style={{ fontSize: 34, marginBottom: 8 }}>Sales Engine</h1>
    <p style={{ color: "#aab4c0", maxWidth: 760 }}>Find sale candidates across the portfolio, assemble evidence-backed listing drafts, and manage approval before marketplace publication.</p>
    <p role="status" style={{ color: "#8b949e", padding: 12, background: "#111820", borderRadius: 8 }}>{message}</p>
    {!authorized ? <form onSubmit={login} style={{ ...panelStyle, maxWidth: 420, marginTop: 20 }}>
      <h2>Owner sign-in</h2><label htmlFor="sales-password">Sales Engine password</label>
      <input id="sales-password" type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required style={{ display: "block", width: "100%", margin: "10px 0 14px", padding: 12, background: "#0b0f14", color: "#e6edf3", border: "1px solid #394858", borderRadius: 8 }} />
      <button disabled={busy} style={buttonStyle}>Sign in</button>
      <p style={{ color: "#8b949e", fontSize: 12 }}>Configure SALES_ENGINE_ADMIN_PASSWORD and SALES_ENGINE_SESSION_SECRET in the deployment environment.</p>
    </form> : <>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", margin: "24px 0" }}>
        <button disabled={busy || !enabled} onClick={scan} style={buttonStyle}>{busy ? "Working…" : "Scan portfolio & build drafts"}</button>
        <a href="https://flippa.com/sell/saas" target="_blank" rel="noreferrer" style={{ ...buttonStyle, textDecoration: "none", background: "#212b36" }}>Open Flippa seller workflow ↗</a>
        <button onClick={logout} style={{ ...buttonStyle, background: "#303b48" }}>Sign out</button>
      </div>
      {!enabled && <section style={panelStyle}><h2>Persistence not configured</h2><p>Set DATABASE_URL, then run <code>npm run db:generate</code> and <code>npm run db:migrate</code>. Drafts require durable database storage.</p></section>}
      <div style={{ display: "flex", gap: 12, margin: "22px 0", flexWrap: "wrap" }}>
        <Metric label="Tracked assets" value={assets.length} />
        <Metric label="Draft listings" value={assets.reduce((n, a) => n + a.listings.length, 0)} />
        <Metric label="Approved handoffs" value={assets.reduce((n, a) => n + a.listings.filter(l => l.approvalStatus === "APPROVED_TO_PUBLISH").length, 0)} />
        <Metric label="Published by engine" value={assets.reduce((n, a) => n + a.listings.filter(l => l.status === "PUBLISHED").length, 0)} />
      </div>
      <h2>Sale pipeline</h2>
      {assets.length === 0 ? <section style={panelStyle}>No sale drafts yet. Configure the database, then run a portfolio scan.</section> : <div style={{ display: "grid", gap: 12 }}>
        {assets.map(asset => <article key={asset.id} style={panelStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div><h3 style={{ margin: "0 0 6px" }}>{asset.name}</h3><a href={asset.repoUrl} target="_blank" rel="noreferrer" style={{ color: "#79c0ff" }}>{asset.repoFullName} ↗</a></div>
            <div style={{ textAlign: "right" }}><strong>Metadata {asset.readinessScore}/20</strong><div style={{ color: "#8b949e", fontSize: 12 }}>{asset.status.replaceAll("_", " ")}{asset.inventoryStatus === "UNAVAILABLE" ? " · NOT IN CURRENT INVENTORY" : ""}</div></div>
          </div>
          <p style={{ color: "#aab4c0" }}>{asset.listings[0]?.summary ?? "No listing draft generated."}</p>
          <ul style={{ color: "#8b949e", fontSize: 13 }}>{(asset.blockers ?? []).slice(0, 4).map(item => <li key={item}>{item}</li>)}</ul>
          {asset.listings.map(listing => <div key={listing.id} style={{ borderTop: "1px solid #303b48", paddingTop: 12, marginTop: 12, display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div><strong>{listing.title}</strong><div style={{ color: "#8b949e", fontSize: 12 }}>{listing.marketplace.toUpperCase()} · {listing.approvalStatus.replaceAll("_", " ")} · Asking price: {listing.askingPrice == null ? "Not set" : `$${listing.askingPrice.toLocaleString()}`}</div></div>
            {listing.approvalStatus !== "APPROVED_TO_PUBLISH" && <button disabled={busy || asset.inventoryStatus === "UNAVAILABLE"} onClick={() => approve(listing)} style={buttonStyle}>Approve manual handoff</button>}
            {listing.approvalStatus === "APPROVED_TO_PUBLISH" && <span style={{ display: "flex", gap: 12, alignItems: "center" }}><a href="https://flippa.com/sell/saas" target="_blank" rel="noreferrer" style={{ color: "#79c0ff" }}>Continue on Flippa ↗</a><button disabled={busy} onClick={() => withdraw(listing.id)} style={{ ...buttonStyle, background: "#303b48" }}>Withdraw approval</button></span>}
          <div style={{ width: "100%" }}><ListingEditor listing={listing} onSaved={async text => { setMessage(text); await refresh(); }} /></div>
          </div>)}
        </article>)}
      </div>}
      <section style={{ ...panelStyle, marginTop: 24 }}><h2>Publication safeguards</h2><ul><li>No live listing is created by the scan job.</li><li>No asking price, revenue, profit, customer count, or traffic is invented.</li><li>Ownership, IP rights, third-party licenses, transferability, deployment, and QA require evidence.</li><li>Approval authorizes manual Flippa handoff only; marketplace fees and publication remain outside the app.</li></ul></section>
    </>}
  </div>;
}
function Metric({ label, value }: { label: string; value: number }) { return <div style={{ ...panelStyle, minWidth: 140, flex: 1 }}><div style={{ color: "#8b949e", fontSize: 12 }}>{label}</div><strong style={{ fontSize: 24 }}>{value}</strong></div>; }
const panelStyle = { background: "#111820", border: "1px solid #263342", borderRadius: 10, padding: 18 };
const buttonStyle = { background: "#238636", color: "white", border: 0, borderRadius: 8, padding: "10px 14px", cursor: "pointer", fontWeight: 600 };
