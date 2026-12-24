export type AdminMenuItem = { id: number; label: string; to: string | null; icon: string; children: AdminMenuItem[] };

// Only registered admin destinations may be followed; database text is never HTML.
export function safeMenuDestination(to: string | null) {
  if (!to) return null;
  if (/^\/admin(?:\/(?:profiles|memberships|stories|inquiries))?$/.test(to)) return to;
  if (/^\/admin\/data(?:\?table=tbl_[a-z_]+)?$/.test(to)) return to;
  return null;
}

export function isMenuDestinationActive(to: string | null, pathname: string, search: string) {
  const destination = safeMenuDestination(to);
  if (!destination) return false;
  const queryIndex = destination.indexOf("?");
  const destinationPath = queryIndex === -1 ? destination : destination.slice(0, queryIndex);
  const destinationSearch = queryIndex === -1 ? "" : destination.slice(queryIndex);
  return pathname === destinationPath && search === destinationSearch;
}

export function isMenuItemActive(item: AdminMenuItem, pathname: string, search: string): boolean {
  return isMenuDestinationActive(item.to, pathname, search)
    || item.children.some(child => isMenuItemActive(child, pathname, search));
}
