import { SnapshotBadge } from "@/components/ui";
const ITEMS=["Kyzen first live run + screenshot evidence","Demand test (10 prospects, PR #70 rule)","Executor guardrails: PR-only","PortfoliOS Postgres + auth, exit snapshot mode","Mission Board live on real data","Kyzen PR #79 behind demo-login gate","Nail'd Nails Shopify + Loop","CartVerity Stripe + publish"];
export default function Roadmap(){return(<div><h1>Roadmap</h1><p className="sub">Doctrine: limit NOW to three products — Kyzen, Nail'd Nails, CartVerity. Finishing over starting. <SnapshotBadge/></p>
<div className="grid">{ITEMS.map((t,i)=><div className="card" key={t}><h3>#{i+1}</h3><p>{t}</p></div>)}</div></div>)}
