import { describe, expect, it } from "vitest";
import { toolAllowedForRole } from "../src/lib/composio";

describe("role tool allowlists", () => {
  it("Scout is read-only", () => {
    expect(toolAllowedForRole("Scout", "GITHUB_GET_THE_AUTHENTICATED_USER")).toBe(true);
    expect(toolAllowedForRole("Scout", "GITHUB_CREATE_AN_ISSUE")).toBe(false);
    expect(toolAllowedForRole("Scout", "COMPOSIO_SEARCH_TOOLS")).toBe(true);
  });
  it("Engineer writes but cannot merge or delete", () => {
    expect(toolAllowedForRole("Engineer", "GITHUB_CREATE_A_PULL_REQUEST")).toBe(true);
    expect(toolAllowedForRole("Engineer", "GITHUB_MERGE_A_PULL_REQUEST")).toBe(false);
    expect(toolAllowedForRole("Engineer", "GITHUB_DELETE_A_REPOSITORY")).toBe(false);
  });
  it("Hardener reads and files issues only", () => {
    expect(toolAllowedForRole("Hardener", "GITHUB_CREATE_AN_ISSUE")).toBe(true);
    expect(toolAllowedForRole("Hardener", "GITHUB_CREATE_A_PULL_REQUEST")).toBe(false);
  });
  it("Chief cannot run destructive tools either", () => {
    expect(toolAllowedForRole("Chief", "GITHUB_DELETE_A_REPOSITORY")).toBe(false);
    expect(toolAllowedForRole("Chief", "GITHUB_CREATE_A_PULL_REQUEST")).toBe(true);
  });
});
