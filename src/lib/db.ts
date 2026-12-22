/**
 * Prisma client, lazily loaded so the dashboard builds/runs without a
 * generated client or DATABASE_URL (bundled-snapshot mode). Run
 * `npm run db:generate` after provisioning Postgres for typed access.
 */
export const dbEnabled = Boolean(process.env.DATABASE_URL);
type PrismaClientLike = Record<string, unknown>;
let client: PrismaClientLike | null = null;
export async function getPrisma(): Promise<PrismaClientLike | null> {
  if (!dbEnabled) return null;
  if (!client) {
    const mod = (await import("@prisma/client")) as unknown as {
      PrismaClient: new () => PrismaClientLike;
    };
    client = new mod.PrismaClient();
  }
  return client;
}
