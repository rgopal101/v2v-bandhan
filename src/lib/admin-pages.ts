export type AdminPageDefinition = {
  table: string;
  view: string;
  title: string;
  mode?: "form";
  addLabel?: string;
  readOnly?: boolean;
  defaults?: Record<string, string | number>;
  hiddenFields?: string[];
};

export const adminPages: AdminPageDefinition[] = [
  { table: "tbl_user", view: "add-user", title: "Add User", mode: "form", defaults: { del_status: 0 } },
  { table: "tbl_user", view: "users", title: "User List", addLabel: "Add user", defaults: { del_status: 0 } },
  { table: "tbl_user", view: "deleted-users", title: "Deleted User List", addLabel: "Add user", defaults: { del_status: 0 } },
  { table: "tbl_userlog", view: "login-history", title: "Login History", readOnly: true },
  { table: "tbl_menu", view: "primary-menu", title: "Primary Menu", defaults: { idmenu: 0, del: 0 }, hiddenFields: ["idmenu", "del"] },
  { table: "tbl_menuperm", view: "menu-permissions", title: "Menu Permission" },
  { table: "tbl_menu", view: "secondary-menu", title: "Secondary Menu", defaults: { del: 0 }, hiddenFields: ["del"] },
  { table: "tbl_tags", view: "tags", title: "Manage Tags", defaults: { del: 0 }, hiddenFields: ["del"] },
  { table: "tbl_tags", view: "tag-types", title: "Tag Type", defaults: { idtp: 1, del: 0 }, hiddenFields: ["idtp", "del"] },
  { table: "tbl_profiles", view: "members", title: "Members List", addLabel: "Add member", defaults: { del: 0, gallery_photos: "" } },
  { table: "tbl_profiles", view: "add-member", title: "Add Member", mode: "form", defaults: { del: 0, gallery_photos: "" } },
  { table: "tbl_country", view: "countries", title: "Manage Country", defaults: { del: 0 } },
  { table: "tbl_state", view: "states", title: "Manage State" },
  { table: "tbl_city", view: "cities", title: "Manage City" },
  { table: "tbl_membership", view: "add-membership", title: "Add Membership", mode: "form", defaults: { del: 0 } },
  { table: "tbl_membership", view: "memberships", title: "Membership List", addLabel: "Add membership", defaults: { del: 0 } },
  { table: "tbl_pages", view: "add-page", title: "Add Website Page", mode: "form", defaults: { status: 1 } },
  { table: "tbl_pages", view: "pages", title: "Pages List", addLabel: "Add page", defaults: { status: 1 } },
  { table: "tbl_pages", view: "add-blog", title: "Add Blog", mode: "form", defaults: { status: 1 } },
  { table: "tbl_register", view: "online-leads", title: "Online Leads List", defaults: { status: "Pending" } },
  { table: "tbl_testimonials", view: "add-testimonial", title: "Add Testimonial", mode: "form" },
  { table: "tbl_testimonials", view: "testimonials", title: "Testimonial List", addLabel: "Add testimonial" },
  { table: "tbl_register", view: "registrations", title: "Registration List", defaults: { status: "Completed" } },
  { table: "tbl_profiles_follow", view: "add-lead", title: "Add Local Lead", mode: "form", defaults: { del: 0, lead_status: "New", gallery_photos: "" } },
  { table: "tbl_profiles_follow", view: "local-leads", title: "Local Leads List", addLabel: "Add local lead", defaults: { del: 0, lead_status: "New", gallery_photos: "" } },
  { table: "tbl_profiles_follow", view: "follow-ups", title: "My Follow Ups", defaults: { del: 0, lead_status: "Follow Up", gallery_photos: "" } },
];

export function getAdminPage(table: string, view: string) {
  return adminPages.find(page => page.table === table && page.view === view) ?? null;
}

export function fieldLabel(name: string) {
  return name.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}
