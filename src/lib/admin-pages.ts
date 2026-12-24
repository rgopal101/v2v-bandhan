export type AdminPageDefinition = {
  table: string;
  view: string;
  title: string;
  path: string;
  module: string;
  mode?: "add";
};

export const adminPages: AdminPageDefinition[] = [
  { table: "tbl_user", view: "add-user", title: "Add User", path: "/admin/users/add", module: "users", mode: "add" },
  { table: "tbl_user", view: "users", title: "User List", path: "/admin/users", module: "users" },
  { table: "tbl_user", view: "deleted-users", title: "Deleted User List", path: "/admin/users/deleted", module: "users" },
  { table: "tbl_userlog", view: "login-history", title: "Login History", path: "/admin/login-history", module: "login-history" },
  { table: "tbl_menu", view: "primary-menu", title: "Primary Menu", path: "/admin/menus/primary", module: "menus" },
  { table: "tbl_menuperm", view: "menu-permissions", title: "Menu Permission", path: "/admin/menus/permissions", module: "menu-permissions" },
  { table: "tbl_menu", view: "secondary-menu", title: "Secondary Menu", path: "/admin/menus/secondary", module: "menus" },
  { table: "tbl_tags", view: "tags", title: "Manage Tags", path: "/admin/tags", module: "tags" },
  { table: "tbl_tags", view: "tag-types", title: "Tag Type", path: "/admin/tag-types", module: "tags" },
  { table: "tbl_profiles", view: "members", title: "Members List", path: "/admin/members", module: "members" },
  { table: "tbl_profiles", view: "add-member", title: "Add Member", path: "/admin/members/add", module: "members", mode: "add" },
  { table: "tbl_country", view: "countries", title: "Manage Country", path: "/admin/locations/countries", module: "countries" },
  { table: "tbl_state", view: "states", title: "Manage State", path: "/admin/locations/states", module: "states" },
  { table: "tbl_city", view: "cities", title: "Manage City", path: "/admin/locations/cities", module: "cities" },
  { table: "tbl_membership", view: "add-membership", title: "Add Membership", path: "/admin/membership-plans/add", module: "membership-plans", mode: "add" },
  { table: "tbl_membership", view: "memberships", title: "Membership List", path: "/admin/membership-plans", module: "membership-plans" },
  { table: "tbl_pages", view: "add-page", title: "Add Website Page", path: "/admin/website-pages/add", module: "website-pages", mode: "add" },
  { table: "tbl_pages", view: "pages", title: "Pages List", path: "/admin/website-pages", module: "website-pages" },
  { table: "tbl_pages", view: "add-blog", title: "Add Blog", path: "/admin/blogs/add", module: "blogs", mode: "add" },
  { table: "tbl_register", view: "online-leads", title: "Online Leads List", path: "/admin/online-leads", module: "online-leads" },
  { table: "tbl_testimonials", view: "add-testimonial", title: "Add Testimonial", path: "/admin/testimonials/add", module: "testimonials", mode: "add" },
  { table: "tbl_testimonials", view: "testimonials", title: "Testimonial List", path: "/admin/testimonials", module: "testimonials" },
  { table: "tbl_register", view: "registrations", title: "Registration List", path: "/admin/registrations", module: "registrations" },
  { table: "tbl_profiles_follow", view: "add-lead", title: "Add Local Lead", path: "/admin/local-leads/add", module: "local-leads", mode: "add" },
  { table: "tbl_profiles_follow", view: "local-leads", title: "Local Leads List", path: "/admin/local-leads", module: "local-leads" },
  { table: "tbl_profiles_follow", view: "follow-ups", title: "My Follow Ups", path: "/admin/follow-ups", module: "local-leads" },
];

const tableDefaults: Record<string, string> = {
  tbl_user: "/admin/users",
  tbl_userlog: "/admin/login-history",
  tbl_menu: "/admin/menus/primary",
  tbl_menuperm: "/admin/menus/permissions",
  tbl_tags: "/admin/tags",
  tbl_profiles: "/admin/members",
  tbl_country: "/admin/locations/countries",
  tbl_state: "/admin/locations/states",
  tbl_city: "/admin/locations/cities",
  tbl_membership: "/admin/membership-plans",
  tbl_pages: "/admin/website-pages",
  tbl_register: "/admin/registrations",
  tbl_testimonials: "/admin/testimonials",
  tbl_profiles_follow: "/admin/local-leads",
  tbl_contact: "/admin/inquiries",
};

export function getAdminPage(table: string, view: string) {
  return adminPages.find(page => page.table === table && page.view === view) ?? null;
}

export function isAdminModulePath(path: string) {
  return adminPages.some(page => page.path === path);
}

export function legacyAdminDestination(table: string, view = "") {
  if (view) return getAdminPage(table, view)?.path ?? null;
  return tableDefaults[table] ?? null;
}

export function fieldLabel(name: string) {
  return name.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}
