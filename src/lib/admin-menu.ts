import { canonicalAdminDestination, legacyAdminDestination } from "@/lib/admin-pages";

export type AdminMenuItem = { id: number; label: string; to: string | null; icon: string; children: AdminMenuItem[] };

// Only registered admin destinations may be followed; database text is never HTML.
export function safeMenuDestination(to: string | null) {
  if (!to) return null;
  if (to === "/admin") return to;
  const moduleDestination = canonicalAdminDestination(to);
  if (moduleDestination) return moduleDestination;
  if (/^\/admin\/(?:profiles|memberships|stories|inquiries)$/.test(to)) return to;
  if (to === "/admin/data") return "/admin/members";
  const match = to.match(/^\/admin\/data\?table=(tbl_[a-z_]+)(?:&view=([a-z-]+))?$/);
  if (!match) return null;
  return legacyAdminDestination(match[1], match[2] || "");
}

export function isMenuDestinationActive(to: string | null, pathname: string, search = "") {
  const destination = safeMenuDestination(to);
  if (!destination) return false;
  const queryIndex = destination.indexOf("?");
  const destinationPath = queryIndex === -1 ? destination : destination.slice(0, queryIndex);
  const destinationSearch = queryIndex === -1 ? "" : destination.slice(queryIndex);
  if (destinationPath === "/admin/pages_list" && /^\/admin\/pages\/edit\/[1-9]\d*$/.test(pathname)) return true;
  if (destinationPath === "/admin/manage_page" && pathname === "/admin/pages/add") return true;
  return pathname === destinationPath && (!destinationSearch || search === destinationSearch);
}

export function isMenuItemActive(item: AdminMenuItem, pathname: string, search: string): boolean {
  return isMenuDestinationActive(item.to, pathname, search)
    || item.children.some(child => isMenuItemActive(child, pathname, search));
}
