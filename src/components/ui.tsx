import type { Gate } from "@/data/mission";
const GATE_TIPS: Record<Gate,string> = { green:"Autonomous — Chief reports after", yellow:"Approval card — operator tap", red:"Operator only — credentials/billing/publishing" };
export const GateChip = ({ gate }: { gate: Gate }) => <span className={`chip ${gate}`} tabIndex={0} data-tip={GATE_TIPS[gate]}>{gate.toUpperCase()}</span>;
export const SnapshotBadge = () => <span className="snapshot" tabIndex={0} data-tip="51 repositories inventoried 2026-12-22. Production live — database configured; Composio/OAuth env pending.">PRODUCTION LIVE — database configured; Composio/OAuth env pending</span>;
