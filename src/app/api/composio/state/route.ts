import { NextResponse } from "next/server";
import { composioConnectionState } from "@/lib/composio";

export const dynamic = "force-dynamic";

/** GET → live Composio connection state (honest not-configured when no key). */
export async function GET() {
  try {
    return NextResponse.json(await composioConnectionState());
  } catch (e) {
    return NextResponse.json(
      { configured: true, toolkits: [], note: e instanceof Error ? e.message : "state check failed" },
      { status: 502 },
    );
  }
}
