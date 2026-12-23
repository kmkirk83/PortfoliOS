import { NextRequest, NextResponse } from "next/server";
import { scanSalesPortfolio } from "@/lib/sales-worker";
import { salesSessionCookieName, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  if (!verifySalesSession(request.cookies.get(salesSessionCookieName())?.value)) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const result = await scanSalesPortfolio();
    return NextResponse.json({ ...result, note: "Drafts are internal only. No marketplace listings were published and no pricing or performance claims were invented." });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Portfolio scan failed." }, { status: 503 });
  }
}
