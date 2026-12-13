# PortfoliOS control plane deployment

## Architecture

- Railway runs the always-on Node.js API.
- Railway PostgreSQL stores runs, jobs, leases, and per-repository scan coverage.
- GitHub Actions provides a scheduled execution trigger and can also be invoked manually.
- The controller and product repositories remain independent.

## Deploy

1. Provision a Railway Node service from this repository and attach a PostgreSQL service.
2. Set `DATABASE_URL` from Railway's PostgreSQL connection string.
3. Set `CONTROL_TOKEN` and `WORKER_TOKEN` to separate high-entropy random secrets.
4. Set `DATABASE_SSL=true` only if the selected PostgreSQL provider requires TLS.
5. Deploy. Railway runs `npm ci`, applies the idempotent migration, starts the API, and checks `/healthz`.
6. In the PortfoliOS GitHub repository settings, add Actions secrets:
   - `CONTROL_PLANE_URL`: public HTTPS Railway service URL.
   - `PORTFOLIOS_CONTROL_TOKEN`: same value as Railway `CONTROL_TOKEN`.
7. Enable GitHub Actions and run **Daily PortfoliOS Scheduler** manually once to verify enqueueing.

## API

- `GET /healthz`: database-backed health check.
- `POST /api/runs`: authenticated run creation; creates the run and initial durable job in one transaction.
- `POST /api/jobs/claim`: authenticated worker lease using PostgreSQL `FOR UPDATE SKIP LOCKED`.
- `POST /api/jobs/:id/complete` and `POST /api/jobs/:id/fail`: authenticated job completion.

All API credentials are bearer tokens. Never commit secrets. Put the service behind HTTPS. Rotate tokens if exposed.

## Current boundary

This first control-plane slice provides persistent state, authenticated API access, durable queueing, leases, and a daily trigger. It does not yet contain the repository scanner, AI coding adapter, GitHub App installation-token exchange, or remote worker that checks out product repositories. Those are subsequent slices; do not mark a portfolio run complete until those workers report measured results.
