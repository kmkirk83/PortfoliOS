"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
export const MENUS = [
 { label: "Mission", tip: "Queue, board and operator gates", items: [
   { href: "/mission", label: "Board", tip: "Kanban by lifecycle state" },
   { href: "/mission/queue", label: "Queue", tip: "Ranked global execution queue" },
   { href: "/gates", label: "Gates", tip: "Green / Yellow / Red approval inbox" } ] },
 { label: "Agents", tip: "Swarm roles and runs", items: [
   { href: "/agents", label: "Roster", tip: "Five roles, status, kill switch" },
   { href: "/agents/runs", label: "Runs", tip: "Execution run history (snapshot)" },
   { href: "/agents/roles", label: "Roles", tip: "Role definitions and write scopes" } ] },
 { label: "Portfolio", tip: "51-repo registry", items: [
   { href: "/", label: "Projects", tip: "Active projects and NOW-three" },
   { href: "/portfolio/registry", label: "Registry", tip: "All 51 repos with status" },
   { href: "/portfolio/roadmap", label: "Roadmap", tip: "Sprint order and doctrine" },
   { href: "/portfolio/add", label: "Add project", tip: "Register a project (local state)" } ] },
 { label: "System", tip: "Blockers, health, settings", items: [
   { href: "/system/blockers", label: "Blockers", tip: "Live blockers and owners" },
   { href: "/system/health", label: "Health", tip: "Deploy and data-source status" },
   { href: "/system/settings", label: "Settings", tip: "Profile, accounts, theme, keys" },
   { href: "/onboarding", label: "Onboarding", tip: "Guided setup wizard" },
   { href: "/sales", label: "Sales Engine", tip: "Portfolio sales listings" } ] },
];
const ALL = MENUS.flatMap((m) => m.items.map((i) => ({ ...i, section: m.label })));
export function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState<string[]>(MENUS.map((m) => m.label));
  const toggle = (l: string) => setOpen(open.includes(l) ? open.filter((x) => x !== l) : [...open, l]);
  return (<aside className="side">
    <div className="brand">PORTFOLI<span>OS</span><div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: ".1em" }}>MISSION CONTROL</div></div>
    {MENUS.map((m) => (<div className="menu" key={m.label}>
      <button onClick={() => toggle(m.label)} data-tip={m.tip} aria-expanded={open.includes(m.label)}>{m.label}<span>{open.includes(m.label) ? "▾" : "▸"}</span></button>
      <div className={`submenu ${open.includes(m.label) ? "open" : ""}`}>
        {m.items.map((i) => <a key={i.href} href={i.href} data-tip={i.tip} className={path === i.href ? "active" : ""}>{i.label}</a>)}
      </div></div>))}
    <p style={{ fontSize: 12, color: "var(--muted)" }}>Quick actions <span className="kbd">⌘K</span></p>
  </aside>);
}
export function Crumbs() {
  const path = usePathname();
  const hit = ALL.find((i) => i.href === path);
  return <div className="crumbs"><a href="/">PortfoliOS</a>{hit ? <> / {hit.section} / <b style={{ color: "var(--text)" }}>{hit.label}</b></> : path !== "/" ? <> / {path.slice(1)}</> : null}</div>;
}
export function Palette() {
  const [show, setShow] = useState(false); const [q, setQ] = useState("");
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setShow((s) => !s); } if (e.key === "Escape") setShow(false); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, []);
  if (!show) return null;
  const hits = ALL.filter((i) => (i.label + i.section).toLowerCase().includes(q.toLowerCase()));
  return (<div className="palette-bg" onClick={() => setShow(false)}>
    <div className="palette" onClick={(e) => e.stopPropagation()}>
      <input autoFocus placeholder="Jump to… (Esc to close)" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits.map((i) => <a key={i.href} href={i.href}><span>{i.label}</span><span className="hint">{i.section} · {i.tip}</span></a>)}
      {hits.length === 0 && <a>No matches</a>}
    </div></div>);
}
export function CardMenu({ items }: { items: { label: string; href?: string; tip?: string }[] }) {
  const [open, setOpen] = useState(false);
  return (<span className="cardmenu">
    <button aria-label="Card options" data-tip="Options" onClick={() => setOpen(!open)}>⋯</button>
    {open && <span className="dropdown" onMouseLeave={() => setOpen(false)}>
      {items.map((i) => i.href ? <a key={i.label} href={i.href} data-tip={i.tip}>{i.label}</a> : <button key={i.label} data-tip={i.tip} onClick={() => setOpen(false)}>{i.label}</button>)}
    </span>}
  </span>);
}
