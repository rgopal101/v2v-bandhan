import { describe, expect, it } from "vitest";
import { safeMenuDestination } from "@/lib/admin-menu";
describe("database menu destinations", () => {
  it("allows existing admin pages and schema-driven table pages", () => {
    expect(safeMenuDestination("/admin/profiles")).toBe("/admin/profiles");
    expect(safeMenuDestination("/admin/data?table=tbl_menu")).toBe("/admin/data?table=tbl_menu");
  });
  it("does not navigate to external, executable or missing legacy pages", () => {
    for (const to of ["https://example.com", "javascript:alert(1)", "//example.com", "dashboard.php", "/admin/unknown", "/admin/data?table=tbl_menu&redirect=https://example.com"]) expect(safeMenuDestination(to)).toBeNull();
    expect(safeMenuDestination(null)).toBeNull();
  });
});