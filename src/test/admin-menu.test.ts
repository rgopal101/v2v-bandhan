import { describe, expect, it } from "vitest";
import { isMenuDestinationActive, isMenuItemActive, safeMenuDestination } from "@/lib/admin-menu";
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

describe("primary and secondary menu active states", () => {
  it("marks only the secondary link whose table query matches the current page", () => {
    expect(isMenuDestinationActive("/admin/data?table=tbl_menu", "/admin/data", "?table=tbl_menu")).toBe(true);
    expect(isMenuDestinationActive("/admin/data?table=tbl_tags", "/admin/data", "?table=tbl_menu")).toBe(false);
    expect(isMenuDestinationActive("/admin/data?table=tbl_menu", "/admin/data", "")).toBe(false);
  });

  it("marks a primary group when any nested secondary link is active", () => {
    const group = {
      id: 1,
      label: "Manage Menu",
      to: null,
      icon: "",
      children: [{ id: 2, label: "Primary Menu", to: "/admin/data?table=tbl_menu", icon: "", children: [] }],
    };
    expect(isMenuItemActive(group, "/admin/data", "?table=tbl_menu")).toBe(true);
    expect(isMenuItemActive(group, "/admin/data", "?table=tbl_user")).toBe(false);
  });
});
