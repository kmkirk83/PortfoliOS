import { createHmac, timingSafeEqual } from "node:crypto";
const COOKIE = "portfolio_sales_session";
const TTL_SECONDS = 8 * 60 * 60;
function secret() { return process.env.SALES_ENGINE_SESSION_SECRET; }
function signature(expires: string, key: string) { return createHmac("sha256", key).update(expires).digest("hex"); }
export function verifySalesSession(token?: string) {
  const key = secret();
  if (!key || !token) return false;
  const [expires, supplied] = token.split(".");
  if (!expires || !supplied || !/^\d+$/.test(expires) || Number(expires) < Math.floor(Date.now() / 1000)) return false;
  const expected = signature(expires, key);
  const a = Buffer.from(supplied); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function createSalesSession() {
  const key = secret();
  if (!key) throw new Error("SALES_ENGINE_SESSION_SECRET is not configured.");
  const expires = String(Math.floor(Date.now() / 1000) + TTL_SECONDS);
  return { cookieName: COOKIE, value: `${expires}.${signature(expires, key)}`, maxAge: TTL_SECONDS };
}
export function verifySalesPassword(password: string) {
  const expected = process.env.SALES_ENGINE_ADMIN_PASSWORD;
  if (!expected || !password) return false;
  const a = Buffer.from(password); const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function salesSessionCookieName() { return COOKIE; }
