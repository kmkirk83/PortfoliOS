# Completion Matrix — Cycle 1 (2026-12-22)

Implemented / Tested / Deployed / Verified are separate columns. Honest state only.

| Capability | Implemented | Tested | Deployed | Verified | Notes |
|---|---|---|---|---|---|
| Repo inventory (51 repos) | Yes | n/a | n/a | Yes | GitHub search API 2026-12-22 |
| PROJECT_REGISTRY.md | Yes | n/a | In repo | Yes | Unknowns marked unknown |
| Governance file set (9) | Yes | n/a | In repo | Yes | Reflects verified state |
| Dashboard (Next.js) | Yes | Build | No | Local build | Bundled registry snapshot until DB |
| Prisma schema (21 models) | Yes | Format only | No | Partial | Engine download blocked in build env; validate pending |
| Initial migration SQL | Yes | No | No | No | Generated mechanically; verify via prisma migrate diff |
| pg-boss worker + schedules | Yes (adapter) | Typecheck | No | No | Env-gated on DATABASE_URL |
| GitHub adapter | Yes | Typecheck | No | Partial | Same API used manually for inventory |
| AI provider abstraction | Yes | Typecheck | No | No | Anthropic/OpenAI/xAI-Grok, key-gated |
| Health + projects API | Yes | Build | No | Local build | /api/health, /api/projects |
| Priority scoring | Yes | Vitest 3/3 | No | Yes | tests/priority.test.ts |
| Typecheck | — | Pass | — | Yes | tsc --noEmit exit 0 |
| Production build | — | Pass | — | Yes | next build exit 0, 4 routes |
| CI workflow | File in docs/ | No | No | No | App lacks workflow permission; manual add |
| Docker | Dockerfile | No | No | No | Not built this cycle |
| Auth/authorization | No | No | No | No | Next cycle; dashboard is read-only snapshot |

| Sales Engine data model + migration | Yes | Pending CI | No | No | Durable SaleAsset, SaleListing, SaleActivity |
| Portfolio sale discovery | Yes | Pending CI | No | No | Live GitHub affiliations with registry fallback |
| Listing draft generator | Yes | Unit tests added | No | No | No fabricated financials, traffic, or asking prices |
| Owner-only sales workspace | Yes | Pending CI | No | No | Signed HttpOnly session cookie |
| Flippa publication | No | n/a | No | No | Manual seller workflow; no public listing API integrated |
