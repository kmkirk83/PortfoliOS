// Snapshot of governance state, 2026-12-22. Source of truth remains the
// Markdown files in repo root until Postgres + auth land (ADR-005).
export const SNAPSHOT_DATE = "2026-12-22";
export type Gate = "green" | "yellow" | "red";
export type TaskState = "queued" | "running" | "verifying" | "blocked" | "done";
export interface MissionTask { id:number; project:string; title:string; owner:string; gate:Gate; state:TaskState; evidence?:string }
export const TASKS: MissionTask[] = [
 {id:1,project:"Kyzen",title:"First live measurement run (Groq free tier via PR #80 OPENAI_BASE_URL)",owner:"Engineer → Verifier",gate:"yellow",state:"running",evidence:"Schema drift fixed 2026-12-22; runs persist, mock fallback until Groq env set"},
 {id:2,project:"Kyzen",title:"Demand test execution (PR #70 rule: 10 prospects, ≥2 paid pilots or ≥5 WTP calls)",owner:"Chief",gate:"red",state:"queued",evidence:"Brief ready; operator sends outreach"},
 {id:3,project:"Nail'd Nails",title:"Create Shopify store, install Loop, recreate $29/$59/$99 tiers",owner:"Scout + operator",gate:"red",state:"blocked",evidence:"Operator billing step; Oct state must be re-verified"},
 {id:4,project:"CartVerity",title:"Stripe keys, publish, daily scan on",owner:"Engineer + operator",gate:"red",state:"blocked",evidence:"Operator keys"},
 {id:5,project:"Kyzen",title:"PR #79 update: merge main (9 conflicts), CI green, preview QA — demo-login gate must clear before merge",owner:"Engineer → Verifier",gate:"yellow",state:"queued",evidence:"Hard security gate recorded 2026-12-22"},
 {id:6,project:"PortfoliOS",title:"Provision Postgres + auth; Prisma validation in CI; exit snapshot mode",owner:"Engineer + operator",gate:"yellow",state:"queued"},
 {id:7,project:"PortfoliOS",title:"Mission Control GUI: /mission board, /agents roster, /gates inbox",owner:"Engineer",gate:"green",state:"verifying",evidence:"This PR"},
 {id:8,project:"Kyzen",title:"Executor guardrails: PR-only, no direct main pushes, stale-claims fix",owner:"Hardener",gate:"yellow",state:"queued",evidence:"Auto Approve deleted 2026-12-22 (092069b)"},
 {id:9,project:"Portfolio",title:"Archive candidates sign-off list (nothing archived without operator)",owner:"Scout",gate:"red",state:"queued",evidence:"Triage complete: zero UNTRIAGED in registry docs"},
];
export interface Blocker { title:string; project:string; needs:string; since:string }
export const BLOCKERS: Blocker[] = [
 {title:"No working live LLM provider (OpenAI key errors silently → mock)",project:"Kyzen",needs:"Groq free key + 3 env vars in Vercel",since:"2026-12-22"},
 {title:"Shopify store not created; Loop not installed",project:"Nail'd Nails",needs:"Operator account/billing",since:"2026-10-20"},
 {title:"Base44 paying-subscriber status unknown",project:"Nail'd Nails",needs:"Operator Base44 check",since:"2026-10-20"},
 {title:"Stripe credentials + publish",project:"CartVerity",needs:"Operator keys",since:"2026-10-17"},
 {title:"GitHub App lacks workflow-file permission (403)",project:"Portfolio-wide",needs:"Browser edit as operator",since:"2026-12-15"},
 {title:"No Postgres/auth — dashboard snapshot mode",project:"PortfoliOS",needs:"DATABASE_URL + auth",since:"2026-12-22"},
 {title:"Walkthrough video + Acquire listing",project:"Kyzen",needs:"Operator recording/posting",since:"2026-12-16"},
 {title:"PR #79 demo-login security gate",project:"Kyzen",needs:"Disable/gate demo login in prod before merge",since:"2026-12-22"},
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
 {cls:"yellow" as Gate,label:"Yellow — approval card",desc:"GitHub writes, Vercel env/deploy, idempotent schema changes, auth/billing/schema merges.",items:["Kyzen PR #80 merge + Groq env","PR #79 merge (after demo-login gate)"]},
 {cls:"red" as Gate,label:"Red — operator only",desc:"Credentials, billing, publishing, archive/delete, price negotiation, merging past a security gate.",items:["Groq key creation","Shopify store + Loop billing","CartVerity Stripe keys","Demand-test outreach sending","Repo archive sign-off"]},
];
export const NOW_THREE = [
 {name:"Kyzen",repo:"kyzen",status:"Live run pending Groq key",chip:"P0"},
 {name:"Nail'd Nails",repo:"nail-studio",status:"Shopify + Loop not started",chip:"P1"},
 {name:"CartVerity",repo:"cartverity2",status:"Awaiting Stripe keys",chip:"P2"},
];
