import { NextResponse } from "next/server";
import { AGENT_ROLES, executeRoleTool, type AgentRole } from "@/lib/composio";

export const dynamic = "force-dynamic";

/** POST { role, toolSlug, arguments } → allowlist-checked tool execution. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    role?: string;
    toolSlug?: string;
    arguments?: Record<string, unknown>;
  };
  const role = AGENT_ROLES.find((r) => r === body.role) as AgentRole | undefined;
  if (!role || !body.toolSlug) {
    return NextResponse.json({ error: "role and toolSlug are required" }, { status: 400 });
  }
  try {
    const out = await executeRoleTool(role, body.toolSlug, body.arguments ?? {});
    return NextResponse.json(out, { status: out.status });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "tool execution failed" }, { status: 502 });
  }
}
