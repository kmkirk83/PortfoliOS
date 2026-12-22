# Shared Services

Candidates only — extract when two+ products need it (ADR: no premature coupling).

| Service | Consumers | State |
|---|---|---|
| AI provider abstraction | Kyzen, PortfolioOS | Implemented in PortfolioOS (src/lib/ai.ts); Kyzen has own |
| GitHub integration adapter | PortfolioOS | Implemented (src/lib/github.ts), token via env |
| Auth | Kyzen (own), future products | Not extracted |
| Billing (Stripe) | CartVerity (pending), Nail'd Nails (Loop/Shopify) | Not extracted; different providers |
| Job queue (pg-boss) | PortfolioOS | Wired, env-gated |
| Deployment (Vercel) | Kyzen live; PortfolioOS pending | Connected |
