# Security and Deployment Status

Updated 2026-12-22.

## Deployments (verified)
- Kyzen (kyzen-demo, Vercel): main a4c2600 deployed successfully 2026-12-21 20:55 PT. Auto-deploys on main push.
- PortfolioOS: not deployed. No DB provisioned.
- Nail'd Nails: Base44 prototype live (mynailstudio.base44.app); Shopify not created.

## Security posture
- Kyzen CI: contents:read, no lockfile auto-repair (2026-12-21). Executor still pushes direct to main — open risk, queue item 8.
- GitHub App: no workflow-file permission; writes surface approval cards.
- Secrets: none committed in this repo; .env.example contains names only.
- EarnMachine (autoincome-app): fabricated earnings; do not launch; strip env identifiers from history if revived.
- Auto Approve workflow in kyzen: startup_failure every run (437) — dead automation, remove.
