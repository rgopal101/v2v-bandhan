import { describe, expect, it } from "vitest";
import { adminPages, fieldLabel, getAdminPage, legacyAdminDestination } from "@/lib/admin-pages";
import { safeMenuDestination } from "@/lib/admin-menu";

describe("dedicated menu modules", () => {
  it("defines 26 unique destinations across 16 independent modules", () => {
    expect(adminPages).toHaveLength(26);
    expect(new Set(adminPages.map(page => page.path)).size).toBe(26);
    expect(new Set(adminPages.map(page => page.module)).size).toBe(16);
    for (const page of adminPages) expect(getAdminPage(page.table, page.view)?.path).toBe(page.path);
  });

  it("marks every Add destination for a direct-open explicit form", () => {
    const addViews = ["add-user", "add-member", "add-membership", "add-page", "add-blog", "add-testimonial", "add-lead"];
    for (const view of addViews) expect(adminPages.find(page => page.view === view)?.mode).toBe("add");
  });

  it("maps legacy table links to matching dedicated pages and rejects mismatches", () => {
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=add-user")).toBe("/admin/users/add");
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=primary-menu")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=unknown")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user")).toBe("/admin/users");
    expect(legacyAdminDestination("tbl_profiles_follow", "follow-ups")).toBe("/admin/follow-ups");
  });

  it("turns database field names into readable detail labels", () => {
    expect(fieldLabel("first_name")).toBe("First Name");
    expect(fieldLabel("next_followup")).toBe("Next Followup");
  });
});
