import { NextRequest, NextResponse } from "next/server";
import { createSalesSession, salesSessionCookieName, verifySalesPassword, verifySalesSession } from "@/lib/sales-auth";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  return NextResponse.json({ authorized: verifySalesSession(request.cookies.get(salesSessionCookieName())?.value) });
}
export async function POST(request: NextRequest) {
  let body: { password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  if (!process.env.SALES_ENGINE_ADMIN_PASSWORD || !process.env.SALES_ENGINE_SESSION_SECRET) {
    return NextResponse.json({ error: "Configure SALES_ENGINE_ADMIN_PASSWORD and SALES_ENGINE_SESSION_SECRET before enabling the Sales Engine." }, { status: 503 });
  }
  if (!verifySalesPassword(body.password ?? "")) return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  const session = createSalesSession();
  const response = NextResponse.json({ authorized: true });
  response.cookies.set(session.cookieName, session.value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: session.maxAge });
  return response;
}
export async function DELETE() {
  const response = NextResponse.json({ authorized: false });
  response.cookies.set(salesSessionCookieName(), "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
  return response;
}
