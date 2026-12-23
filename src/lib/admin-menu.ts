export type AdminMenuItem = { id: number; label: string; to: string | null; icon: string; children: AdminMenuItem[] };

// Only registered admin destinations may be followed; database text is never HTML.
export function safeMenuDestination(to: string | null) {
  if (!to) return null;
  if (/^\/admin(?:\/(?:profiles|memberships|stories|inquiries))?$/.test(to)) return to;
  if (/^\/admin\/data(?:\?table=tbl_[a-z_]+)?$/.test(to)) return to;
  return null;
}