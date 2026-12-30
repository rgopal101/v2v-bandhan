export type AdminPageDefinition = {
  table: string;
  view: string;
  title: string;
  path: string;
  legacyPath: string;
  module: string;
  mode?: "add";
};

// Canonical paths reproduce tbl_menu.link exactly, including case and query strings.
export const adminPages: AdminPageDefinition[] = [
  { table: "tbl_user", view: "add-user", title: "Add User", path: "/admin/add_user", legacyPath: "/admin/users/add", module: "users", mode: "add" },
  { table: "tbl_user", view: "users", title: "User List", path: "/admin/user_list", legacyPath: "/admin/users", module: "users" },
  { table: "tbl_user", view: "deleted-users", title: "Deleted User List", path: "/admin/del_user_list", legacyPath: "/admin/users/deleted", module: "users" },
  { table: "tbl_userlog", view: "login-history", title: "Login History", path: "/admin/login_history", legacyPath: "/admin/login-history", module: "login-history" },
  { table: "tbl_menu", view: "primary-menu", title: "Primary Menu", path: "/admin/p_menu", legacyPath: "/admin/menus/primary", module: "menus" },
  { table: "tbl_menuperm", view: "menu-permissions", title: "Menu Permission", path: "/admin/menu_perm", legacyPath: "/admin/menus/permissions", module: "menu-permissions" },
  { table: "tbl_menu", view: "secondary-menu", title: "Secondary Menu", path: "/admin/s_menu", legacyPath: "/admin/menus/secondary", module: "menus" },
  { table: "tbl_tags", view: "tags", title: "Manage Tags", path: "/admin/manage_tags", legacyPath: "/admin/tags", module: "tags" },
  { table: "tbl_tags", view: "tag-types", title: "Tag Type", path: "/admin/tag_type", legacyPath: "/admin/tag-types", module: "tags" },
  { table: "tbl_member", view: "members", title: "Members List", path: "/admin/members_list", legacyPath: "/admin/members", module: "members" },
  { table: "tbl_member", view: "add-member", title: "Add Member", path: "/admin/add_member", legacyPath: "/admin/members/add", module: "members", mode: "add" },
  { table: "tbl_country", view: "countries", title: "Manage Country", path: "/admin/manage_country", legacyPath: "/admin/locations/countries", module: "countries" },
  { table: "tbl_state", view: "states", title: "Manage State", path: "/admin/manage_state", legacyPath: "/admin/locations/states", module: "states" },
  { table: "tbl_city", view: "cities", title: "Manage City", path: "/admin/manage_city", legacyPath: "/admin/locations/cities", module: "cities" },
  { table: "tbl_membership", view: "add-membership", title: "Add Membership", path: "/admin/add_membership_plan", legacyPath: "/admin/membership-plans/add", module: "membership-plans", mode: "add" },
  { table: "tbl_membership", view: "memberships", title: "Membership List", path: "/admin/membership_list", legacyPath: "/admin/membership-plans", module: "membership-plans" },
  { table: "tbl_pages", view: "add-page", title: "Add Website Page", path: "/admin/manage_page", legacyPath: "/admin/website-pages/add", module: "website-pages", mode: "add" },
  { table: "tbl_pages", view: "pages", title: "Pages List", path: "/admin/pages_list", legacyPath: "/admin/website-pages", module: "website-pages" },
  { table: "tbl_pages", view: "add-blog", title: "Add Blog", path: "/admin/add_blog", legacyPath: "/admin/blogs/add", module: "blogs", mode: "add" },
  { table: "tbl_register", view: "online-leads", title: "Online Leads List", path: "/admin/leads_list", legacyPath: "/admin/online-leads", module: "online-leads" },
  { table: "tbl_testimonials", view: "add-testimonial", title: "Add Testimonial", path: "/admin/add_testimonial", legacyPath: "/admin/testimonials/add", module: "testimonials", mode: "add" },
  { table: "tbl_testimonials", view: "testimonials", title: "Testimonial List", path: "/admin/list_testimonial", legacyPath: "/admin/testimonials", module: "testimonials" },
  { table: "tbl_register", view: "registrations", title: "Registration List", path: "/admin/registration_list", legacyPath: "/admin/registrations", module: "registrations" },
  { table: "tbl_profiles_follow", view: "add-lead", title: "Add Local Lead", path: "/admin/add_Interested", legacyPath: "/admin/local-leads/add", module: "local-leads", mode: "add" },
  { table: "tbl_profiles_follow", view: "local-leads", title: "Local Leads List", path: "/admin/interested_list", legacyPath: "/admin/local-leads", module: "local-leads" },
  { table: "tbl_profiles_follow", view: "follow-ups", title: "My Follow Ups", path: "/admin/my_follow_up?id=51", legacyPath: "/admin/follow-ups", module: "local-leads" },
];

const tableDefaults: Record<string, string> = {
  tbl_user: "/admin/user_list",
  tbl_userlog: "/admin/login_history",
  tbl_menu: "/admin/p_menu",
  tbl_menuperm: "/admin/menu_perm",
  tbl_tags: "/admin/manage_tags",
  tbl_member: "/admin/members_list",
  tbl_profiles: "/admin/members_list",
  tbl_country: "/admin/manage_country",
  tbl_state: "/admin/manage_state",
  tbl_city: "/admin/manage_city",
  tbl_membership: "/admin/membership_list",
  tbl_pages: "/admin/pages_list",
  tbl_register: "/admin/registration_list",
  tbl_testimonials: "/admin/list_testimonial",
  tbl_profiles_follow: "/admin/interested_list",
  tbl_contact: "/admin/inquiries",
};

function pathnameOf(destination: string) {
  const queryIndex = destination.indexOf("?");
  return queryIndex === -1 ? destination : destination.slice(0, queryIndex);
}

export function canonicalAdminDestination(destination: string) {
  const pathname = pathnameOf(destination);
  const extensionless = pathname.replace(/\.php$/, "");
  if (extensionless !== pathname && adminPages.some(page => pathnameOf(page.path) === extensionless)) {
    return extensionless + destination.slice(pathname.length);
  }
  if (pathname === "/admin/pages/add" || /^\/admin\/pages\/edit\/[1-9]\d*$/.test(pathname)) return destination;
  if (adminPages.some(page => pathnameOf(page.path) === pathname)) return destination;
  return adminPages.find(page => page.legacyPath === pathname)?.path ?? null;
}

export function isAdminModulePath(path: string) {
  return path === "/admin/pages/add" || /^\/admin\/pages\/edit\/[1-9]\d*$/.test(path) || adminPages.some(page => pathnameOf(page.path) === pathnameOf(path));
}

export function getAdminPage(table: string, view: string) {
  return adminPages.find(page => page.table === (table === "tbl_profiles" ? "tbl_member" : table) && page.view === view) ?? null;
}

export function legacyAdminDestination(table: string, view = "") {
  if (view) return getAdminPage(table, view)?.path ?? null;
  return tableDefaults[table] ?? null;
}

export function fieldLabel(name: string) {
  return name.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}
