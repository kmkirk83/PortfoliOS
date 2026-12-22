import { NextResponse } from "next/server";
export function GET() {
  return NextResponse.json({
    ok: true,
    service: "portfolioos",
    database: process.env.DATABASE_URL ? "configured" : "not_configured",
    github: process.env.GITHUB_TOKEN ? "configured" : "not_configured",
    time: new Date().toISOString(),
  });
}
