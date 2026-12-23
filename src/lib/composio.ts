import { Composio } from "@composio/core";

/**
 * Composio sessions for Mission Control swarm roles.
 * Env-gated on COMPOSIO_API_KEY (ak_ Platform project key). Without it,
 * every entry point reports an honest not-configured state — no fake data.
 * Connected accounts live under user id "poppa-key" (GitHub ACTIVE,
 * verified 2026-12-22). Server-side only: never import from client code.
 */
export const COMPOSIO_USER_ID = process.env.COMPOSIO_USER_ID?.trim() || "poppa-key";

export const AGENT_ROLES = ["Chief", "Scout", "Engineer", "Verifier", "Hardener"] as const;
export type AgentRole = (typeof AGENT_ROLES)[number];

export function composioConfigured(): boolean {
  return Boolean(process.env.COMPOSIO_API_KEY?.trim());
}

let client: Composio | null = null;
export function getComposio(): Composio | null {
  if (!composioConfigured()) return null;
  client ??= new Composio(); // reads COMPOSIO_API_KEY from env
  return client;
}

/**
 * Role tool allowlists, enforced in the execute route before any call.
 * Scout/Verifier are read-only; Engineer writes branches/PRs but cannot
 * merge or delete; Hardener reads + files issues; Chief is broadest but
 * still cannot run destructive tools. Meta discovery tools are allowed
 * for every role so agents can find slugs at runtime.
 */
const META_TOOLS = new Set([
  "COMPOSIO_SEARCH_TOOLS",
  "COMPOSIO_GET_TOOL_SCHEMAS",
  "COMPOSIO_MANAGE_CONNECTIONS",
  "COMPOSIO_WAIT_FOR_CONNECTIONS",
]);
const READ_ONLY = /_(GET|LIST|SEARCH|CHECK|FETCH|RETRIEVE|VIEW|DESCRIBE)_|_GET_|^GITHUB_GET_|^GITHUB_LIST_|^GITHUB_SEARCH_/;
const DESTRUCTIVE = /_(DELETE|REMOVE|DESTROY|MERGE|CLOSE|ARCHIVE)_|_DELETE_|_MERGE_/;

export function toolAllowedForRole(role: AgentRole, toolSlug: string): boolean {
  const slug = toolSlug.toUpperCase();
  if (META_TOOLS.has(slug)) return true;
  if (DESTRUCTIVE.test(slug)) return false;
  switch (role) {
    case "Scout":
    case "Verifier":
      return READ_ONLY.test(slug);
    case "Hardener":
      return READ_ONLY.test(slug) || /_CREATE_ISSUE|_CREATE_AN_ISSUE/.test(slug);
    case "Engineer":
      return READ_ONLY.test(slug) || /_(CREATE|UPDATE|ADD|PUSH|COMMIT|COMMENT|REVIEW)_/.test(slug);
    case "Chief":
      return true;
  }
}

export interface RoleSessionInfo {
  role: AgentRole;
  configured: boolean;
  sessionId?: string;
  userId: string;
  toolkits: string[];
  note?: string;
}

/** Create a Composio session scoped to one swarm role. */
export async function createRoleSession(role: AgentRole): Promise<RoleSessionInfo> {
  const composio = getComposio();
  if (!composio) {
    return { role, configured: false, userId: COMPOSIO_USER_ID, toolkits: [], note: "COMPOSIO_API_KEY not set" };
  }
  const readOnly = role === "Scout" || role === "Verifier";
  const config = {
    toolkits: ["github"],
    manageConnections: true,
    tags: readOnly
      ? { disabled: ["createHint", "updateHint", "destructiveHint"] }
      : { requireApproval: ["destructiveHint"] },
  } as Parameters<typeof composio.sessions.create>[1];
  const session = await composio.sessions.create(COMPOSIO_USER_ID, config);
  return { role, configured: true, sessionId: session.sessionId, userId: COMPOSIO_USER_ID, toolkits: ["github"] };
}

export interface ConnectionState {
  configured: boolean;
  userId: string;
  toolkits: { slug: string; name: string; connected: boolean; status?: string }[];
  note?: string;
}

/** Live connection state for the Agents page (github toolkit today). */
export async function composioConnectionState(): Promise<ConnectionState> {
  const composio = getComposio();
  if (!composio) {
    return { configured: false, userId: COMPOSIO_USER_ID, toolkits: [], note: "COMPOSIO_API_KEY not set in this deployment" };
  }
  const session = await composio.sessions.create(COMPOSIO_USER_ID, { toolkits: ["github"] });
  const res = await session.toolkits({ toolkits: ["github"] } as never);
  return {
    configured: true,
    userId: COMPOSIO_USER_ID,
    toolkits: res.items.map((t) => ({
      slug: t.slug,
      name: t.name,
      connected: Boolean(t.connection?.isActive),
      status: t.connection?.connectedAccount?.status,
    })),
  };
}

/** Execute one tool inside a fresh role session, allowlist-enforced. */
export async function executeRoleTool(role: AgentRole, toolSlug: string, args: Record<string, unknown>) {
  if (!toolAllowedForRole(role, toolSlug)) {
    return { ok: false as const, status: 403, error: `Tool ${toolSlug} is not allowed for role ${role}` };
  }
  const composio = getComposio();
  if (!composio) {
    return { ok: false as const, status: 503, error: "COMPOSIO_API_KEY not set in this deployment" };
  }
  const session = await composio.sessions.create(COMPOSIO_USER_ID, { toolkits: ["github"], manageConnections: true });
  const result = await session.execute(toolSlug, args);
  return { ok: true as const, status: 200, sessionId: session.sessionId, result };
}
