# Security and Deployment Status

Updated 2026-12-22.

## Deployments (verified)
- Kyzen (kyzen-demo, Vercel): main a4c2600 deployed successfully 2026-12-21 20:55 PT. Auto-deploys on main push.
- PortfolioOS: production https://portfolioos-wine.vercel.app (project portfolioos prj_ANWNI5S1gMdmudrMaiaXdX6YTNTQ, deployment dpl_HbVZCa9qbAXrAg7f95mpqcHdgAqf READY 2026-12-22, main a1470d2). Snapshot mode: no DATABASE_URL, no auth yet — read-only registry snapshot; do not put sensitive data in it until auth + DB land.
- Nail'd Nails: Base44 prototype live (mynailstudio.base44.app); Shopify not created.

## Security posture
- Kyzen CI: contents:read, no lockfile auto-repair (2026-12-21). Executor still pushes direct to main — open risk, queue item 8.
- GitHub App: no workflow-file permission; writes surface approval cards.
- Secrets: none committed in this repo; .env.example contains names only.
- EarnMachine (autoincome-app): fabricated earnings; do not launch; strip env identifiers from history if revived.
- Auto Approve workflow in kyzen: startup_failure every run (437) — dead automation, remove.
