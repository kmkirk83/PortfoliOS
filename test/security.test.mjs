import test from "node:test";
import assert from "node:assert/strict";
import { hasBearerToken } from "../src/security.mjs";

test("accepts the exact bearer token", () => {
  assert.equal(hasBearerToken("Bearer secret-value", "secret-value"), true);
});

test("rejects missing, malformed, and incorrect tokens", () => {
  assert.equal(hasBearerToken(undefined, "secret-value"), false);
  assert.equal(hasBearerToken("Basic secret-value", "secret-value"), false);
  assert.equal(hasBearerToken("Bearer wrong", "secret-value"), false);
});

test("fails closed when no expected token is configured", () => {
  assert.equal(hasBearerToken("Bearer anything", ""), false);
  assert.equal(hasBearerToken("Bearer anything", undefined), false);
});
