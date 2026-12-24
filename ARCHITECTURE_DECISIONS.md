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

## ADR-006 (2026-12-24): eve for agent runtime; Queues for event transport
PortfoliOS remains the dedicated portfolio control-plane repository; managed product repositories remain separate. Crosswalk is an external coordination and recovery layer. Use eve for filesystem-defined agents, durable sessions/workflows, specialist subagents, and agent schedules. Use Vercel Queues for durable event delivery, retries, and independent consumer groups. PostgreSQL/Prisma remains the canonical task, run, checkpoint, idempotency, evidence, and audit ledger. Queue retention is not permanent memory.

Keep pg-boss as the existing compatibility/self-host adapter during staged migration. Do not dual-dispatch a task or register duplicate schedules. Add eve and Queues incrementally behind explicit configuration, prove replay/idempotency/recovery and permission boundaries, and retire legacy paths only in a separately reviewed change. Agents default to read-only; branch-scoped writes are limited to assigned implementation tasks. Merge, production deploy, paid activation, permission changes, destructive operations, and secret access require owner approval.

Implementation detail and acceptance tests: `docs/AGENT_RUNTIME_ARCHITECTURE.md`. This ADR records the target architecture; it does not claim the runtime is implemented or deployed.
