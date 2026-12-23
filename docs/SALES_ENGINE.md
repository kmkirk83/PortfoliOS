# PortfolioOS Sales Engine

## Purpose
A portfolio-level commercialization subsystem. It lives inside the independent PortfoliOS control plane and never modifies product repositories.

## Pipeline
1. Enumerate repositories visible to the connected GitHub token using owner, collaborator, and organization-member affiliations; fall back to the bundled registry snapshot when GITHUB_TOKEN is absent. Forks, archived projects, and the control plane itself are excluded. Upsert sale-candidate records.
2. Generate a conservative Flippa-ready draft from known repository metadata.
3. Track evidence gaps and readiness. No unsupported revenue, profit, traffic, customer, deployment, or valuation claims are created.
4. Owner reviews and approves a draft for manual marketplace handoff.
5. Seller completes Flippa's account, classification, verification, package/fee, and publication steps.
6. Marketplace URL, financial evidence, buyer activity, and sale outcome can be recorded in persistent records in later iterations.

## Current integration boundary
The current implementation creates durable internal drafts and approval records. It does not publish listings to Flippa. No supported public listing-creation API was verified for this implementation. Use Flippa's seller workflow at https://flippa.com/sell/saas after approval. Do not automate browser submission or bypass marketplace checks.

## Setup
- Set DATABASE_URL in the deployment and worker environments.\n- Set SALES_ENGINE_ADMIN_PASSWORD and a long random SALES_ENGINE_SESSION_SECRET in the deployment environment. Never commit real values.\n- Set GITHUB_TOKEN with read-only repository metadata/content access for live portfolio enumeration; without it, the engine uses the bundled registry snapshot.
- Run `npm run db:generate` and `npm run db:migrate`.
- Deploy the Next.js app and independently running pg-boss worker.
- Open `/sales`, then scan portfolio.
- Review blockers and evidence before approving a manual handoff.

## Safety and commercial integrity
- Do not list an asset unless the seller has rights to transfer it.
- Verify open-source and third-party licenses and any restrictions.
- Financial and traffic claims require source evidence.
- Never infer valuation from repository size, commits, stars, or code volume.
- The scan is discovery only; readiness scores are metadata completeness scores, not valuation or sale-readiness opinions. Live GitHub inventory requires a valid GITHUB_TOKEN; the fallback snapshot may be stale.
- Approval is not publication and does not authorize marketplace fees.
