import { SnapshotBadge } from "@/components/ui";
const ITEMS=["Kyzen live measurement achieved (Gemini, 5 persisted runs)","Demand test (10 prospects, PR #70 rule)","Executor guardrails: PR-only","PortfoliOS Composio/OAuth env paste + redeploy","Mission Board live on real data","Kyzen tokenized public audit share link","Nail'd Nails trial store — Dec 27 activation decision; Loop + Base44 check","CartVerity test-mode wiring + webhook (live catalog verified)"];
export default function Roadmap(){return(<div><h1>Roadmap</h1><p className="sub">Doctrine: limit NOW to three products — Kyzen, Nail'd Nails, CartVerity. Finishing over starting. <SnapshotBadge/></p>
<div className="grid">{ITEMS.map((t,i)=><div className="card" key={t}><h3>#{i+1}</h3><p>{t}</p></div>)}</div></div>)}
