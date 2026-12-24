import { describe, expect, it } from "vitest";
import { adminPages, fieldLabel, getAdminPage } from "@/lib/admin-pages";
import { safeMenuDestination } from "@/lib/admin-menu";

describe("menu-specific admin pages", () => {
  it("defines a unique table and view for every menu page", () => {
    expect(adminPages).toHaveLength(26);
    expect(new Set(adminPages.map(page => `${page.table}:${page.view}`)).size).toBe(adminPages.length);
    for (const page of adminPages) expect(getAdminPage(page.table, page.view)).toEqual(page);
  });

  it("opens every Add destination as a form", () => {
    const addViews = ["add-user", "add-member", "add-membership", "add-page", "add-blog", "add-testimonial", "add-lead"];
    for (const view of addViews) expect(adminPages.find(page => page.view === view)?.mode).toBe("form");
  });

  it("accepts only matching view destinations and keeps legacy table links valid", () => {
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=add-user")).toBe("/admin/data?table=tbl_user&view=add-user");
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=primary-menu")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=unknown")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user")).toBe("/admin/data?table=tbl_user");
  });

  it("turns database field names into readable form labels", () => {
    expect(fieldLabel("first_name")).toBe("First Name");
    expect(fieldLabel("next_followup")).toBe("Next Followup");
  });
});
