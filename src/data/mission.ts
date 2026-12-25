// Governance state verified 2026-12-24. Production live — database configured;
// Composio/OAuth env pending. Source of truth: Markdown files in repo root.
export const SNAPSHOT_DATE = "2026-12-24";
export type Gate = "green" | "yellow" | "red";
export type TaskState = "queued" | "running" | "verifying" | "blocked" | "done";
export interface MissionTask { id:number; project:string; title:string; owner:string; gate:Gate; state:TaskState; evidence?:string }
export const TASKS: MissionTask[] = [
 {id:1,project:"Kyzen",title:"Live measurement achieved (Gemini, 5 persisted runs) — Jan 5 demand test next",owner:"Engineer → Verifier",gate:"yellow",state:"done",evidence:"gemini-3.5-flash-lite via OpenAI-compatible endpoint; scores 74–95; other engines not_configured, never simulated; v0.4.0"},
 {id:2,project:"Kyzen",title:"Demand test execution (PR #70 rule: 10 prospects, ≥2 paid pilots or ≥5 WTP calls)",owner:"Chief",gate:"red",state:"queued",evidence:"Brief ready; operator sends outreach"},
 {id:3,project:"Nail'd Nails",title:"Create Shopify store, install Loop, recreate $29/$59/$99 tiers",owner:"Scout + operator",gate:"red",state:"blocked",evidence:"Operator billing step; Oct state must be re-verified"},
 {id:4,project:"CartVerity",title:"Stripe keys, publish, daily scan on",owner:"Engineer + operator",gate:"red",state:"blocked",evidence:"Operator keys"},
 {id:5,project:"Kyzen",title:"Tokenized public audit share link",owner:"Engineer → Verifier",gate:"yellow",state:"queued",evidence:"PR #79 closed superseded 2026-12-23; demo-login gate not waived for that lineage"},
 {id:6,project:"PortfoliOS",title:"Composio/OAuth env paste + redeploy",owner:"Engineer + operator",gate:"yellow",state:"queued",evidence:"Production health ok, database configured; COMPOSIO_API_KEY + AUTH_SECRET + one OAuth provider pending"},
 {id:7,project:"PortfoliOS",title:"Mission Control GUI: /mission board, /agents roster, /gates inbox",owner:"Engineer",gate:"green",state:"verifying",evidence:"This PR"},
 {id:8,project:"Kyzen",title:"Executor guardrails: PR-only, no direct main pushes, stale-claims fix",owner:"Hardener",gate:"yellow",state:"queued",evidence:"Auto Approve deleted 2026-12-22 (092069b)"},
 {id:9,project:"Portfolio",title:"Archive candidates sign-off list (nothing archived without operator)",owner:"Scout",gate:"red",state:"queued",evidence:"Triage complete: zero UNTRIAGED in registry docs"},
];
export interface Blocker { title:string; project:string; needs:string; since:string }
export const BLOCKERS: Blocker[] = [
 {title:"Trial store claimed — Dec 27 activation decision; Loop + Base44 check next",project:"Nail'd Nails",needs:"Card/PayPal activation ($1/mo from Dec 27, 2026 ×3, then $39/mo)",since:"2026-12-24"},
 {title:"Base44 paying-subscriber status unknown",project:"Nail'd Nails",needs:"Operator Base44 check",since:"2026-10-20"},
 {title:"Live Stripe catalog verified ($19/$39/$79) — test-mode wiring + webhook next",project:"CartVerity",needs:"Test-mode keys + signed webhook lifecycle",since:"2026-12-24"},
 {title:"GitHub App lacks workflow-file permission (403)",project:"Portfolio-wide",needs:"Browser edit as operator",since:"2026-12-15"},
 {title:"Composio/OAuth env paste + redeploy (PortfoliOS)",project:"PortfoliOS",needs:"COMPOSIO_API_KEY, AUTH_SECRET, one OAuth provider in Vercel",since:"2026-12-24"},
 {title:"Warm-name swap + Jan 5 sends (Kyzen)",project:"Kyzen",needs:"Operator warm names; sends from own accounts",since:"2026-12-24"},
 {title:"Tokenized public audit share link (Kyzen)",project:"Kyzen",needs:"Build + verify",since:"2026-12-24"},
 {title:"Walkthrough video + Acquire listing",project:"Kyzen",needs:"Operator recording/posting",since:"2026-12-16"},
];
export interface AgentRole { name:string; job:string; writes:string; concurrency:string; status:"active"|"idle"|"scheduled"; assignment:string }
export const AGENTS: AgentRole[] = [
 {name:"Chief",job:"Orchestrates queue, decomposes, reports to operator",writes:"Governance docs, task board",concurrency:"1",status:"active",assignment:"Swarm coordination, demand-test pack"},
 {name:"Scout",job:"Read-only verification: CI, PRs, deploys, registry",writes:"Nothing — reports only",concurrency:"≤4 parallel",status:"active",assignment:"Toolkit audit, CI checks"},
 {name:"Engineer",job:"One scoped task, branch + PR, never main",writes:"Feature branch, one repo",concurrency:"≤3, one repo each",status:"active",assignment:"Mission Control GUI, Kyzen PR #80"},
 {name:"Verifier",job:"Independent PR check: CI, diff vs spec, preview QA",writes:"PR review comments",concurrency:"≤2",status:"idle",assignment:"Awaiting PR #80 CI"},
 {name:"Hardener",job:"Security/ops sweeps: secrets, CVEs, schema drift",writes:"Issues + fix PRs",concurrency:"1, scheduled",status:"scheduled",assignment:"Executor guardrails (queue #8)"},
];
export const GATES = [
 {cls:"green" as Gate,label:"Green — autonomous",desc:"Scouting, branch+PR, docs, merge after Verifier + green CI. Chief reports after.",items:["Mission Control GUI PR","Dependabot superseded closures with evidence"]},
 {cls:"yellow" as Gate,label:"Yellow — approval card",desc:"GitHub writes, Vercel env/deploy, idempotent schema changes, auth/billing/schema merges.",items:["Kyzen audit share-link PR","PortfoliOS Composio/OAuth env + redeploy"]},
 {cls:"red" as Gate,label:"Red — operator only",desc:"Credentials, billing, publishing, archive/delete, price negotiation, merging past a security gate.",items:["Shopify activation billing","CartVerity live-mode switch","Demand-test outreach sending","Repo archive sign-off"]},
];
export const NOW_THREE = [
 {name:"Kyzen",repo:"kyzen",status:"Live measurement achieved (Gemini, 5 persisted runs) — Jan 5 demand test next",chip:"P0"},
 {name:"Nail'd Nails",repo:"nail-studio",status:"Trial store claimed — Dec 27 activation decision; Loop + Base44 check next",chip:"P1"},
 {name:"CartVerity",repo:"cartverity2",status:"Live Stripe catalog verified ($19/$39/$79) — test-mode wiring + webhook next",chip:"P2"},
];
