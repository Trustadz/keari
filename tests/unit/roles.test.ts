import { describe, expect, it } from "vitest";
import { hasPermission, permissionsForRole } from "@/modules/identity/roles";

describe("project role permissions", () => {
  it("gives the owner every permission", () => {
    for (const permission of permissionsForRole("owner")) {
      expect(hasPermission("owner", permission)).toBe(true);
    }
    expect(hasPermission("owner", "project.access")).toBe(true);
  });

  it("lets researchers contribute facts without selecting products", () => {
    expect(hasPermission("researcher", "product.manage")).toBe(true);
    expect(hasPermission("researcher", "product.select")).toBe(false);
    expect(hasPermission("researcher", "project.access")).toBe(false);
  });

  it("keeps viewers read-only", () => {
    expect(hasPermission("viewer", "project.read")).toBe(true);
    expect(hasPermission("viewer", "activity.comment")).toBe(false);
    expect(hasPermission("viewer", "project.workflow")).toBe(false);
  });
});
