import { describe, expect, it } from "vitest";
import { isMenuDestinationActive, isMenuItemActive, safeMenuDestination } from "@/lib/admin-menu";

describe("database menu destinations", () => {
  it("allows dedicated admin pages and maps old table URLs", () => {
    expect(safeMenuDestination("/admin/users")).toBe("/admin/users");
    expect(safeMenuDestination("/admin/profiles")).toBe("/admin/profiles");
    expect(safeMenuDestination("/admin/data?table=tbl_menu")).toBe("/admin/menus/primary");
  });

  it("does not navigate to external, executable or missing legacy pages", () => {
    for (const to of ["https://example.com", "javascript:alert(1)", "//example.com", "dashboard.php", "/admin/unknown", "/admin/data?table=tbl_menu&redirect=https://example.com"]) expect(safeMenuDestination(to)).toBeNull();
    expect(safeMenuDestination(null)).toBeNull();
  });
});

describe("primary and secondary menu active states", () => {
  it("marks only the dedicated secondary path that matches the current page", () => {
    expect(isMenuDestinationActive("/admin/menus/primary", "/admin/menus/primary")).toBe(true);
    expect(isMenuDestinationActive("/admin/menus/secondary", "/admin/menus/primary")).toBe(false);
    expect(isMenuDestinationActive("/admin/data?table=tbl_menu", "/admin/menus/primary")).toBe(true);
  });

  it("marks a primary group when any nested secondary link is active", () => {
    const group = {
      id: 1,
      label: "Manage Menu",
      to: null,
      icon: "",
      children: [{ id: 2, label: "Primary Menu", to: "/admin/menus/primary", icon: "", children: [] }],
    };
    expect(isMenuItemActive(group, "/admin/menus/primary", "")).toBe(true);
    expect(isMenuItemActive(group, "/admin/users", "")).toBe(false);
  });
});
