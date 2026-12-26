import type { ReactNode } from "react";
import "./globals.css";
import registry from "@/data/registry.json";
import { BLOCKERS, TASKS } from "@/data/mission";
import { Sidebar, Crumbs, Palette } from "@/components/nav";
import { AvatarMenu } from "@/components/avatar";
import { auth } from "@/auth";
export const metadata = { title: "PortfoliOS Mission Control", description: "Agent swarm control plane for kmkirk83 portfolio" };
export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await auth().catch(() => null);
  const active = registry.filter((r) => r.status.startsWith("ACTIVE")).length;
  const queued = TASKS.filter((t) => t.state === "queued" || t.state === "running").length;
  return (
    <html lang="en"><body><div className="shell"><Sidebar /><div className="content"><Palette />
      <header className="topbar">
        <div className="brand" data-tip="Agent swarm control plane">MISSION CONTROL</div>
        
        <div className="stats">
          <div className="stat" data-tip="Repositories in registry snapshot">Repos<b>{registry.length}</b></div>
          <div className="stat" data-tip="Repos with ACTIVE status">Active<b>{active}</b></div>
          <div className="stat" data-tip="Open blockers needing action">Live blockers<b>{BLOCKERS.length}</b></div>
          <div className="stat" data-tip="Queued + running mission tasks">Queue depth<b>{queued}</b></div>
        <AvatarMenu user={session?.user?.name ?? session?.user?.email} /></div>
      </header>
      <Crumbs /><main>{children}</main>
      <footer>51 repositories inventoried 2026-12-22. Production live — database configured; Composio/OAuth env pending. Governance: PROJECT_REGISTRY.md · GLOBAL_EXECUTION_QUEUE.md · BLOCKERS.md. Agents propose, system verifies, operator touches gates only.</footer></div></div></body></html>
  );
}
