import { NextResponse } from "next/server";
import registry from "@/data/registry.json";
export function GET() {
  return NextResponse.json({ source: "bundled-snapshot-2026-12-22", count: registry.length, projects: registry });
}
