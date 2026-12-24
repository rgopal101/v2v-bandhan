import { describe, expect, it } from "vitest";
import { adminBreadcrumbs } from "@/lib/admin-breadcrumbs";
import { adminPages } from "@/lib/admin-pages";

describe("admin breadcrumbs", () => {
  it("keeps nested menu ancestry and clickable canonical destinations", () => {
    const items = [{ id: 1, label: "Manage Users", icon: "", to: null, children: [{ id: 2, label: "Staff", icon: "", to: null, children: [{ id: 3, label: "Add User", icon: "", to: "/admin/add_user", children: [] }] }] }];
    expect(adminBreadcrumbs(items, "/admin/add_user")).toEqual([{ label: "Dashboard", to: "/admin" }, { label: "Manage Users", to: "/admin/add_user" }, { label: "Staff", to: "/admin/add_user" }, { label: "Add User", to: "/admin/add_user" }]);
  });
  it("supports every registered page when no menu is assigned", () => {
    for (const page of adminPages) {
      const [path, query] = page.path.split("?");
      expect(adminBreadcrumbs([], path, query ? `?${query}` : "").at(-1)).toEqual({ label: page.title, to: page.path });
    }
  });
  it("preserves follow-up queries without exposing PHP compatibility URLs", () => {
    const item = { id: 1, label: "Follow ups.php", icon: "", to: "/admin/my_follow_up.php?id=51", children: [] };
    expect(adminBreadcrumbs([item], "/admin/my_follow_up", "?id=51").at(-1)).toEqual({ label: "Follow ups", to: "/admin/my_follow_up?id=51" });
  });
});