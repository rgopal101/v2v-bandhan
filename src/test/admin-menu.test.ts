import { describe, expect, it } from "vitest";
import { isMenuDestinationActive, isMenuItemActive, safeMenuDestination } from "@/lib/admin-menu";

describe("database menu destinations", () => {
  it("preserves database filenames and maps old friendly or table URLs", () => {
    expect(safeMenuDestination("/admin/s_menu")).toBe("/admin/s_menu");
    expect(safeMenuDestination("/admin/s_menu.php")).toBe("/admin/s_menu");
    expect(safeMenuDestination("/admin/my_follow_up.php?id=51")).toBe("/admin/my_follow_up?id=51");
    expect(safeMenuDestination("/admin/my_follow_up?id=51")).toBe("/admin/my_follow_up?id=51");
    expect(safeMenuDestination("/admin/users")).toBe("/admin/user_list");
    expect(safeMenuDestination("/admin/profiles")).toBe("/admin/profiles");
    expect(safeMenuDestination("/admin/data?table=tbl_menu")).toBe("/admin/p_menu");
  });

  it("does not navigate to external, executable or missing legacy pages", () => {
    for (const to of ["https://example.com", "javascript:alert(1)", "//example.com", "dashboard", "/admin/unknown", "/admin/data?table=tbl_menu&redirect=https://example.com"]) expect(safeMenuDestination(to)).toBeNull();
    expect(safeMenuDestination(null)).toBeNull();
  });
});

describe("primary and secondary menu active states", () => {
  it("marks only the database-named secondary path that matches the current page", () => {
    expect(isMenuDestinationActive("/admin/p_menu", "/admin/p_menu")).toBe(true);
    expect(isMenuDestinationActive("/admin/s_menu", "/admin/p_menu")).toBe(false);
    expect(isMenuDestinationActive("/admin/data?table=tbl_menu", "/admin/p_menu")).toBe(true);
    expect(isMenuDestinationActive("/admin/my_follow_up?id=51", "/admin/my_follow_up", "?id=51")).toBe(true);
  });

  it("marks a primary group when any nested secondary link is active", () => {
    const group = {
      id: 1,
      label: "Manage Menu",
      to: null,
      icon: "",
      children: [{ id: 2, label: "Primary Menu", to: "/admin/p_menu", icon: "", children: [] }],
    };
    expect(isMenuItemActive(group, "/admin/p_menu", "")).toBe(true);
    expect(isMenuItemActive(group, "/admin/user_list", "")).toBe(false);
  });
});
