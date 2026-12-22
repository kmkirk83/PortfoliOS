import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  const prisma = await getPrisma() as any;
  if (!prisma) return NextResponse.json({ enabled: false, assets: [], message: "Connect DATABASE_URL and run prisma migrate deploy to enable persistent sales records." });
  const assets = await prisma.saleAsset.findMany({ include: { listings: { orderBy: { createdAt: "desc" } } }, orderBy: [{ readinessScore: "desc" }, { updatedAt: "desc" }] });
  return NextResponse.json({ enabled: true, assets });
}
