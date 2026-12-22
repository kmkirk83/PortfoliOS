# Architecture Decisions

## ADR-001 (2026-12-22): Control plane lives in PortfoliOS repo
Prompt 03 specified a new `portfolio-os` repo; operator instruction (2026-12-22) places work in kmkirk83/PortfoliOS. Operator instruction wins. App code at repo root, governance Markdown at root, prompts preserved in prompts/.

## ADR-002: Stack mirrors Kyzen
Next.js + TypeScript + Prisma + PostgreSQL + pg-boss + Vercel dashboard + independent worker. Rationale: operator's proven stack; one mental model across portfolio; pg-boss keeps queue in Postgres (no extra infra).

## ADR-003: Registry is generated, then curated
PROJECT_REGISTRY.md generated from GitHub API; status/priority overlay from verified operator context. Unknown stays unknown.

## ADR-004: Credentials by reference only
DB stores CredentialReferences (provider, label, secret-store pointer), never plaintext tokens.

## ADR-005: Worker env-gated
Worker and queue wiring activate only when DATABASE_URL is set; dashboard builds/runs without DB using bundled registry snapshot, labeled as such.
