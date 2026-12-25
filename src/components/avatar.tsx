"use client";
import { useEffect, useRef, useState } from "react";
export function AvatarMenu({ user }: { user?: string | null }) {
  const [open, setOpen] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", h); document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, []);
  const theme = () => { document.body.classList.toggle("light"); setOpen(false); };
  return (<div className="avatar-wrap" ref={ref}>
    <button className="avatar" aria-haspopup="menu" aria-expanded={open} data-tip={user ? `Account — ${user}` : "Account — not signed in — OAuth env pending"} onClick={() => setOpen(!open)}>{user ? user.slice(0,2).toUpperCase() : "PK"}</button>
    {open && <div className="avatar-menu" role="menu">
      <div className="head"><b>{user ?? "Poppa Key"}</b><span>{user ? "signed in via OAuth" : "not signed in · OAuth env pending"}</span></div>
      <a href="/system/settings" role="menuitem" data-tip="Profile and preferences">Profile</a>
      <a href="/system/settings" role="menuitem" data-tip="Accounts, notifications, keys">Account settings</a>
      <a href="/onboarding" role="menuitem" data-tip="Re-run guided setup">Re-run onboarding</a>
      <a href="/portfolio/add" role="menuitem" data-tip="Register a new project">Add project</a>
      <button role="menuitem" data-tip="Toggle light / dark (local only)" onClick={theme}>Toggle theme</button>
      {user ? <a href="/api/auth/signout" role="menuitem" data-tip="End OAuth session">Sign out</a> : <a href="/signin" role="menuitem" data-tip="OAuth: Google, GitHub, Apple, Microsoft, Discord">Sign in</a>}
    </div>}
  </div>);
}
