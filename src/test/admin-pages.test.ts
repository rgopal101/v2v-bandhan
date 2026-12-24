import { describe, expect, it } from "vitest";
import { adminPages, fieldLabel, getAdminPage, legacyAdminDestination } from "@/lib/admin-pages";
import { safeMenuDestination } from "@/lib/admin-menu";

const storedLinks = [
  "add_user", "user_list", "del_user_list", "login_history",
  "p_menu", "menu_perm", "s_menu", "manage_tags", "tag_type",
  "members_list", "add_member", "manage_country", "manage_state",
  "manage_city", "add_membership_plan", "membership_list", "manage_page",
  "pages_list", "add_blog", "leads_list", "add_testimonial",
  "list_testimonial", "registration_list", "add_Interested",
  "interested_list", "my_follow_up?id=51",
];

describe("dedicated menu modules", () => {
  it("uses every exact tbl_menu.link value as its canonical admin URL", () => {
    expect(adminPages.map(page => page.path)).toEqual(storedLinks.map(link => `/admin/${link}`));
    expect(new Set(adminPages.map(page => page.path)).size).toBe(26);
    expect(new Set(adminPages.map(page => page.legacyPath)).size).toBe(26);
    expect(new Set(adminPages.map(page => page.module)).size).toBe(16);
    for (const page of adminPages) expect(getAdminPage(page.table, page.view)?.path).toBe(page.path);
  });

  it("marks every Add destination for a direct-open explicit form", () => {
    const addViews = ["add-user", "add-member", "add-membership", "add-page", "add-blog", "add-testimonial", "add-lead"];
    for (const view of addViews) expect(adminPages.find(page => page.view === view)?.mode).toBe("add");
  });

  it("maps legacy table links to matching database-named pages and rejects mismatches", () => {
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=add-user")).toBe("/admin/add_user");
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=primary-menu")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user&view=unknown")).toBeNull();
    expect(safeMenuDestination("/admin/data?table=tbl_user")).toBe("/admin/user_list");
    expect(legacyAdminDestination("tbl_profiles_follow", "follow-ups")).toBe("/admin/my_follow_up?id=51");
  });

  it("turns database field names into readable detail labels", () => {
    expect(fieldLabel("first_name")).toBe("First Name");
    expect(fieldLabel("next_followup")).toBe("Next Followup");
  });
});
