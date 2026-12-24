# PortfoliOS

Portfolio control plane for the kmkirk83 project portfolio: central registry,
prioritization, execution queue, and (as it comes online) a Next.js dashboard +
pg-boss worker over PostgreSQL/Prisma.

Source prompts: [`prompts/`](prompts/) (01 operations, 02 architecture, 03 build).
Per operator instruction the system lives in this repo, not a new `portfolio-os` repo.

## Governance (start here)
- [PORTFOLIO_MASTER.md](PORTFOLIO_MASTER.md) — operating rules, portfolio shape
- [PROJECT_REGISTRY.md](PROJECT_REGISTRY.md) — all 51 repos, verified state, next tasks
- [MASTER_ROADMAP.md](MASTER_ROADMAP.md) · [GLOBAL_EXECUTION_QUEUE.md](GLOBAL_EXECUTION_QUEUE.md)
- [DAILY_EXECUTION_LOG.md](DAILY_EXECUTION_LOG.md) · [IMPROVEMENT_LOG.md](IMPROVEMENT_LOG.md)
- [BLOCKERS.md](BLOCKERS.md) · [ARCHITECTURE_DECISIONS.md](ARCHITECTURE_DECISIONS.md)
- [SHARED_SERVICES.md](SHARED_SERVICES.md) · [SECURITY_AND_DEPLOYMENT_STATUS.md](SECURITY_AND_DEPLOYMENT_STATUS.md)
- [docs/COMPLETION_MATRIX.md](docs/COMPLETION_MATRIX.md) — implemented/tested/deployed/verified
- [docs/SALES_ENGINE.md](docs/SALES_ENGINE.md) — portfolio-wide asset sale pipeline and Flippa handoff

## Run locally
```bash
npm install
cp .env.example .env.local   # fill values; never commit secrets
npm run dev                  # dashboard on :3000 (works DB-free, snapshot mode)
npm run typecheck && npm test && npm run build
```

## Sales Engine
Open `/sales` to review portfolio sale candidates and generate internal Flippa listing drafts. Configure `SALES_ENGINE_ADMIN_PASSWORD` and `SALES_ENGINE_SESSION_SECRET` for owner-only access. The current release creates drafts and approval records; it does not publish listings or incur marketplace fees. See [docs/SALES_ENGINE.md](docs/SALES_ENGINE.md).

## Enable database + worker
1. Provision PostgreSQL (e.g. Neon); set `DATABASE_URL`.
2. `npm run db:generate && npm run db:migrate`
3. `npm run worker` — pg-boss queues + schedules (discovery, prioritization,
   repo sync, deployment monitor, daily report; America/Los_Angeles).

## Deploy
- Dashboard: Vercel (root = this repo). Set env vars from `.env.example`.
- Worker: any Node host / Docker (`Dockerfile` provided); run `npm run worker`.
- CI: `.github/workflows/ci.yml` on main (PortfolioOS CI). `docs/ci-workflow.yml`
  is a reference copy only — do not copy it over the live workflow.

## Safety
No secrets in git (credential references only), no live financial transactions
without explicit authorization, no repo/DB deletion. See PORTFOLIO_MASTER.md.
