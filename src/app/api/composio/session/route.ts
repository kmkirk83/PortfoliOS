import { NextResponse } from "next/server";
import { AGENT_ROLES, composioConfigured, createRoleSession, type AgentRole } from "@/lib/composio";

export const dynamic = "force-dynamic";

/** POST { role } → create a Composio session for that swarm role. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { role?: string };
  const role = AGENT_ROLES.find((r) => r === body.role) as AgentRole | undefined;
  if (!role) return NextResponse.json({ error: `role must be one of ${AGENT_ROLES.join(", ")}` }, { status: 400 });
  if (!composioConfigured()) {
    return NextResponse.json(
      { configured: false, role, note: "COMPOSIO_API_KEY not set in this deployment" },
      { status: 503 },
    );
  }
  try {
    return NextResponse.json(await createRoleSession(role));
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "session creation failed" }, { status: 502 });
  }
}
