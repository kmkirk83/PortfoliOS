# Blockers

| Blocker | Project | Needs | Since |
|---|---|---|---|
| No live LLM provider key; zero live measurement runs | Kyzen | Operator-provided key | 2026-12-14 |
| Shopify store not created; Loop not installed | Nail'd Nails | Operator account/billing step | 2026-10-20 |
| Base44 paying-subscriber status unknown | Nail'd Nails | Operator Base44 dashboard check | 2026-10-20 |
| Stripe credentials + publish | CartVerity | Operator keys | 2026-10-17 |
| GitHub App lacks workflow-file permission (403 on .github/workflows writes) | Portfolio-wide | Manual workflow add or browser edit as operator | 2026-12-15 |
| PortfolioOS has no provisioned Postgres (dashboard live in snapshot mode, no auth) | PortfolioOS | DATABASE_URL (Neon or equiv.) + auth before sensitive data | 2026-12-22 |
| Walkthrough video + Acquire listing | Kyzen | Operator recording/posting | 2026-12-16 |
| Prisma engine download ECONNRESET in agent env; schema unvalidated | PortfolioOS | Validate in CI (manual workflow add) or operator machine | 2026-12-22 |

| kyzen Auto Approve workflow startup_failure: invalid YAML indentation (env/with/if dedented) in .github/workflows/auto-approve.yml | Kyzen | Browser edit as operator: re-indent env block under job, with block under step, final if under step; or delete workflow (auto-approval is dead weight, 437 failed runs) | 2026-12-22 |
| kyzen release job: release-please "other side closed" on 12fa1bb4 | Kyzen | Transient; re-run workflow if it recurs | 2026-12-22 |
| PortfoliOS PR #13 Portfolio Sales Engine awaiting review | PortfoliOS | Operator review; do not merge blind | 2026-12-22 |
