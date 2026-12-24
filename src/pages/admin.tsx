import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, ChevronLeft, ChevronDown, LogOut, Database, RefreshCw } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminResponse } from "@/lib/admin-api";
import { isMenuDestinationActive, isMenuItemActive, safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function MenuEntry({ item, nested = false, open, onToggle }: { item: AdminMenuItem; nested?: boolean; open: boolean; onToggle: () => void }) {
  const location = useLocation();
  const menuId = useId();
  const to = safeMenuDestination(item.to);
  const active = isMenuDestinationActive(item.to, location.pathname, location.search);
  const groupActive = isMenuItemActive(item, location.pathname, location.search);
  const Icon = item.icon === "dash" ? LayoutDashboard : item.icon === "stroke-user" ? Users : Database;

  if (to) {
    return <Link
      to={to}
      aria-current={active ? "page" : undefined}
      data-testid={`admin-menu-${item.id}`}
      className={cn(
        "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        nested
          ? "min-h-10 py-2 text-[13px] text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          : "hover:bg-sidebar-accent hover:text-foreground",
        active && (nested
          ? "bg-primary/10 font-semibold text-primary hover:bg-primary/15 hover:text-primary"
          : "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 hover:text-primary-foreground"),
      )}
    >
      <Icon className={cn("shrink-0", nested ? "h-3.5 w-3.5" : "h-4 w-4")} />
      <span className="min-w-0 flex-1 break-words">{item.label}</span>
      {active && nested && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />}
    </Link>;
  }

  if (!item.children.length) {
    return <div className="rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground">
      {item.label}
      <span className="mt-0.5 block text-xs font-normal">This page is not available in this app.</span>
    </div>;
  }

  return <div className={cn("rounded-xl", groupActive && !nested && "bg-primary/[0.04]")}>
    <button
      type="button"
      aria-expanded={open}
      aria-controls={menuId}
      data-testid={`admin-menu-${item.id}`}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        groupActive ? "text-primary" : "text-foreground",
      )}
    >
      <span className="min-w-0 flex-1 break-words">{item.label}</span>
      <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")} aria-hidden="true" />
    </button>
    {open && <div id={menuId} className="ml-3 space-y-0.5 border-l border-primary/15 py-1 pl-2.5">
      <MenuEntries items={item.children} nested />
    </div>}
  </div>;
}

function MenuEntries({ items, nested = false }: { items: AdminMenuItem[]; nested?: boolean }) {
  const location = useLocation();
  const activeGroupId = items.find(item => item.children.length > 0 && isMenuItemActive(item, location.pathname, location.search))?.id ?? null;
  const [openId, setOpenId] = useState<number | null>(activeGroupId);

  useEffect(() => {
    if (activeGroupId !== null) setOpenId(activeGroupId);
  }, [activeGroupId]);

  return <>{items.map(item => <MenuEntry
    key={item.id}
    item={item}
    nested={nested}
    open={openId === item.id}
    onToggle={() => setOpenId(current => current === item.id ? null : item.id)}
  />)}</>;
}

function AdminLayout() {
  const navigate = useNavigate();
  const menu = useQuery({ queryKey: ["admin-menu"], queryFn: async () => {
    const result = await adminResponse<AdminMenuItem[]>("/admin/menu");
    if (!Array.isArray(result.data)) throw new Error("The menu service returned an unsupported response.");
    return result.data;
  }, retry: false, staleTime: 0 });
  const navigation = <>
    <div className="mb-3 flex items-center justify-between px-3">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Admin</span>
      <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Refresh menu" disabled={menu.isFetching} onClick={() => menu.refetch()}><RefreshCw className="h-4 w-4" /></Button>
    </div>
    {menu.isPending ? <p role="status" className="px-3 text-sm">Loading menu…</p> : menu.isError ? <div role="alert" className="space-y-3 px-3 text-sm"><p>Admin menu could not be loaded. Check that the updated menu API is deployed.</p><Button variant="outline" size="sm" onClick={() => menu.refetch()}>Retry menu</Button></div> : !menu.data?.length ? <p className="px-3 text-sm text-muted-foreground">No menu entries are assigned to your account.</p> : <div className="space-y-1.5"><MenuEntries items={menu.data} /></div>}
  </>;
  const logout = () => { sessionStorage.removeItem("v2v_admin_token"); sessionStorage.removeItem("v2v_admin_user"); navigate("/admin/login", { replace: true }); };
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="grid min-h-screen lg:grid-cols-[260px_1fr]">
        <aside className="hidden border-r border-border bg-sidebar p-5 text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
          <Link to="/" className="mb-6 flex items-center gap-2">
            <ChevronLeft className="h-4 w-4" />
            <span className="font-display font-bold">V2V Bandhan</span>
          </Link>
          <nav aria-label="Admin navigation" className="min-h-0 flex-1 overflow-y-auto pr-1">{navigation}</nav>
        </aside>
        <div className="min-w-0 p-6 md:p-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link to="/" className="text-sm font-semibold text-primary lg:invisible">V2V Bandhan</Link>
            <Button onClick={logout} variant="outline"><LogOut className="h-4 w-4"/> Logout</Button>
          </div>
          <nav aria-label="Admin navigation" className="mb-6 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-sidebar p-3 lg:hidden">{navigation}</nav>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
