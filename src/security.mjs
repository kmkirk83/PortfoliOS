import { timingSafeEqual } from "node:crypto";

export function hasBearerToken(header, expected) {
  if (typeof expected !== "string" || !expected) return false;
  const supplied = typeof header === "string" ? header.replace(/^Bearer\\s+/i, "") : "";
  if (!supplied || supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}
