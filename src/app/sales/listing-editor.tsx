"use client";
import { useState } from "react";
type ListingDraft = {
  id: string; title: string; summary: string; description: string; category: string;
  askingPrice: number | null; monthlyRevenue: number | null; monthlyProfit: number | null;
  monthlyTraffic: number | null; financialEvidence: string[] | null; approvalStatus: string;
};
export default function ListingEditor({ listing, onSaved }: { listing: ListingDraft; onSaved: (message: string) => void }) {
  const [title, setTitle] = useState(listing.title);
  const [summary, setSummary] = useState(listing.summary);
  const [description, setDescription] = useState(listing.description);
  const [category, setCategory] = useState(listing.category);
  const [askingPrice, setAskingPrice] = useState(listing.askingPrice?.toString() ?? "");
  const [monthlyRevenue, setMonthlyRevenue] = useState(listing.monthlyRevenue?.toString() ?? "");
  const [monthlyProfit, setMonthlyProfit] = useState(listing.monthlyProfit?.toString() ?? "");
  const [monthlyTraffic, setMonthlyTraffic] = useState(listing.monthlyTraffic?.toString() ?? "");
  const [evidence, setEvidence] = useState((listing.financialEvidence ?? []).join("\n"));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function save() {
    setSaving(true); setError("");
    try {
      const res = await fetch(`/api/sales/${listing.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title, summary, description, category,
        askingPrice: askingPrice || null, monthlyRevenue: monthlyRevenue || null,
        monthlyProfit: monthlyProfit || null, monthlyTraffic: monthlyTraffic || null,
        financialEvidence: evidence.split("\n").map(v => v.trim()).filter(Boolean)
      }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save draft.");
      onSaved("Listing draft saved.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save draft."); }
    finally { setSaving(false); }
  }
  const inputStyle = { display: "block", width: "100%", boxSizing: "border-box" as const, margin: "6px 0 12px", padding: 10, background: "#0b0f14", color: "#e6edf3", border: "1px solid #394858", borderRadius: 6 };
  const labelStyle = { display: "block", color: "#aab4c0", fontSize: 13 };
  return <details style={{ borderTop: "1px solid #303b48", marginTop: 14, paddingTop: 12 }}>
    <summary style={{ cursor: "pointer", color: "#79c0ff" }}>Review and edit complete listing draft</summary>
    <div style={{ paddingTop: 14 }}>
      <label style={labelStyle}>Listing title<input value={title} onChange={e => setTitle(e.target.value)} style={inputStyle}/></label>
      <label style={labelStyle}>Marketplace category<input value={category} onChange={e => setCategory(e.target.value)} style={inputStyle}/></label>
      <label style={labelStyle}>Short summary<textarea value={summary} onChange={e => setSummary(e.target.value)} rows={3} style={inputStyle}/></label>
      <label style={labelStyle}>Full description (Markdown)<textarea value={description} onChange={e => setDescription(e.target.value)} rows={12} style={inputStyle}/></label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
        <label style={labelStyle}>Asking price (USD)<input type="number" min="0" step="1" value={askingPrice} onChange={e => setAskingPrice(e.target.value)} style={inputStyle}/></label>
        <label style={labelStyle}>Monthly revenue<input type="number" min="0" step="0.01" value={monthlyRevenue} onChange={e => setMonthlyRevenue(e.target.value)} style={inputStyle}/></label>
        <label style={labelStyle}>Monthly profit<input type="number" min="0" step="0.01" value={monthlyProfit} onChange={e => setMonthlyProfit(e.target.value)} style={inputStyle}/></label>
        <label style={labelStyle}>Monthly traffic<input type="number" min="0" step="1" value={monthlyTraffic} onChange={e => setMonthlyTraffic(e.target.value)} style={inputStyle}/></label>
      </div>
      <label style={labelStyle}>Evidence references (one URL or document reference per line; required for financial/traffic metrics)<textarea value={evidence} onChange={e => setEvidence(e.target.value)} rows={3} placeholder="https://…" style={inputStyle}/></label>
      <button disabled={saving || listing.approvalStatus === "APPROVED_TO_PUBLISH"} onClick={save} style={{ background: "#238636", color: "white", border: 0, borderRadius: 8, padding: "10px 14px", cursor: "pointer" }}>{saving ? "Saving…" : "Save draft"}</button>
      {error && <p role="alert" style={{ color: "#f85149", fontSize: 13 }}>{error}</p>}
      {listing.approvalStatus === "APPROVED_TO_PUBLISH" && <p style={{ color: "#d29922", fontSize: 12 }}>This draft is approved for handoff. Editing is locked to preserve the approved version; withdraw approval to edit.</p>}
    </div>
  </details>;
}
