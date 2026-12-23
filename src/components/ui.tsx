import type { Gate } from "@/data/mission";
const GATE_TIPS: Record<Gate,string> = { green:"Autonomous — Chief reports after", yellow:"Approval card — operator tap", red:"Operator only — credentials/billing/publishing" };
export const GateChip = ({ gate }: { gate: Gate }) => <span className={`chip ${gate}`} tabIndex={0} data-tip={GATE_TIPS[gate]}>{gate.toUpperCase()}</span>;
export const SnapshotBadge = () => <span className="snapshot" tabIndex={0} data-tip="Rendered from governance files; live DB sync pending DATABASE_URL + auth">SNAPSHOT MODE — governance files, no DB/auth yet</span>;
