import { adminPages } from "@/lib/admin-pages";
import { isMenuDestinationActive, safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";

export type AdminCrumb = { label: string; to?: string };

export function findMenuTrail(items: AdminMenuItem[], pathname: string, search: string): AdminMenuItem[] {
  for (const item of items) {
    const children = findMenuTrail(item.children, pathname, search);
    if (children.length) return [item, ...children];
    if (isMenuDestinationActive(item.to, pathname, search)) return [item];
  }
  return [];
}

function firstDestination(item: AdminMenuItem): string | undefined {
  return safeMenuDestination(item.to) ?? item.children.map(firstDestination).find(Boolean);
}

export function adminBreadcrumbs(items: AdminMenuItem[], pathname: string, search = ""): AdminCrumb[] {
  const home = { label: "Dashboard", to: "/admin" };
  if (pathname === "/admin") return [home];
  if(pathname === '/admin/pages/add' || /^\/admin\/pages\/edit\//.test(pathname)) return [home,{label:'Manage Website'},{label:'Pages',to:'/admin/pages_list'},{label:pathname === '/admin/pages/add'?'Add Page':'Edit Page'}];
  const trail = findMenuTrail(items, pathname, search);
  if (trail.length) return [home, ...trail.map(item => ({ label: item.label.replace(/\.php\b/g, ""), to: firstDestination(item) }))];
  const page = adminPages.find(page => page.path.split("?")[0] === pathname);
  return [home, { label: page?.title ?? (pathname === "/admin/inquiries" ? "Contact Inquiries" : "Admin page"), to: pathname + search }];
}