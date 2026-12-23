import { NavLink, Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, ChevronLeft, LogOut, Database, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { adminResponse } from "@/lib/admin-api";
import { safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function MenuEntries({ items }: { items: AdminMenuItem[] }) {
  const location = useLocation();
  return <>{items.map(item => {
    const to = safeMenuDestination(item.to);
    const Icon = item.icon === "dash" ? LayoutDashboard : item.icon === "stroke-user" ? Users : Database;
    return <div key={item.id} className="space-y-1">
      {to ? <NavLink to={to} end className={({ isActive }) => cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-sidebar-accent", isActive && (!to.includes("?") || location.search === to.slice(to.indexOf("?"))) && "gradient-rose text-primary-foreground")}>
        <Icon className="h-4 w-4 shrink-0" />{item.label}
      </NavLink> : <div className="px-3 py-2 text-sm font-semibold">{item.label}{!item.children.length && <span className="block text-xs font-normal text-muted-foreground">This page is not available in this app.</span>}</div>}
      {!!item.children.length && <div className="ml-3 border-l border-border pl-2"><MenuEntries items={item.children} /></div>}
    </div>;
  })}</>;
}

function AdminLayout() {
  const navigate = useNavigate();
  const menu = useQuery({ queryKey: ["admin-menu"], queryFn: async () => {
    const result = await adminResponse<AdminMenuItem[]>("/admin/menu");
    if (!Array.isArray(result.data)) throw new Error("The menu service returned an unsupported response.");
    return result.data;
  }, retry: false, staleTime: 0 });
  const navigation = <>
    <div className="mb-2 flex items-center justify-between px-3"><span className="text-[11px] uppercase tracking-wider text-muted-foreground">Admin</span><Button variant="ghost" size="sm" aria-label="Refresh menu" disabled={menu.isFetching} onClick={() => menu.refetch()}><RefreshCw className="h-4 w-4" /></Button></div>
    {menu.isPending ? <p role="status" className="px-3 text-sm">Loading menu…</p> : menu.isError ? <div role="alert" className="px-3 text-sm"><p>Admin menu could not be loaded. Check that the updated menu API is deployed.</p><Button variant="outline" size="sm" onClick={() => menu.refetch()}>Retry menu</Button></div> : !menu.data?.length ? <p className="px-3 text-sm text-muted-foreground">No menu entries are assigned to your account.</p> : <MenuEntries items={menu.data} />}
  </>;
  const logout = () => { sessionStorage.removeItem("v2v_admin_token"); sessionStorage.removeItem("v2v_admin_user"); navigate("/admin/login", { replace: true }); };
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="grid lg:grid-cols-[260px_1fr] min-h-screen">
        <aside className="border-r border-border bg-sidebar text-sidebar-foreground p-5 hidden lg:block">
          <Link to="/" className="flex items-center gap-2 mb-8">
            <ChevronLeft className="h-4 w-4" />
            <span className="font-display font-bold">V2V Bandhan</span>
          </Link>
          <nav aria-label="Admin navigation" className="space-y-1">{navigation}</nav>
        </aside>
        <div className="min-w-0 p-6 md:p-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <Link to="/" className="text-sm font-semibold text-primary lg:invisible">V2V Bandhan</Link>
            <Button onClick={logout} variant="outline"><LogOut className="h-4 w-4"/> Logout</Button>
          </div>
          <nav aria-label="Admin navigation" className="mb-6 rounded-lg border border-border bg-sidebar p-3 lg:hidden">{navigation}</nav>
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
