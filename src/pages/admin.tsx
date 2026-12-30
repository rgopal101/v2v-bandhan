import { Toaster } from "sonner";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LoaderCircle, ShieldCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useIsFetching, useQuery } from "@tanstack/react-query";
import { adminResponse, clearAdminSession } from "@/lib/admin-api";
import type { AdminMenuItem } from "@/lib/admin-menu";
import { adminBreadcrumbs } from "@/lib/admin-breadcrumbs";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminFooter } from "@/components/admin/admin-footer";
import { AccountProfile } from "@/components/admin/account-profile";
import { AdminBreadcrumbContext } from "@/components/admin/page-header";
import logoUrl from "@/assets/v2v-bandhan-logo.png";
import { adminPageIdentity } from '@/lib/member-gallery';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const fetching = useIsFetching({ predicate: query => String(query.queryKey[0]).startsWith("admin-") && query.queryKey[0] !== "admin-menu" });
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobile, setMobile] = useState(() => window.innerWidth < 1024);
  const drawer = useRef<HTMLDialogElement>(null);
  const menu = useQuery({ queryKey: ["admin-menu"], queryFn: async () => {
    const result = await adminResponse<AdminMenuItem[]>("/admin/menu");
    if (!Array.isArray(result.data)) throw new Error("The menu service returned an unsupported response.");
    return result.data;
  }, retry: false, staleTime: 0 });
  useEffect(() => { drawer.current?.close(); setDrawerOpen(false); }, [location.pathname, location.search]);
  useEffect(() => {
    const closeOnDesktop = () => { setMobile(window.innerWidth < 1024); if (window.innerWidth >= 1024) { drawer.current?.close(); setDrawerOpen(false); } };
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, []);
  const logout = () => { clearAdminSession(); navigate("/admin/login", { replace: true }); };
  const toggle = () => {
    if (window.innerWidth >= 1024) setCollapsed(current => !current);
    else if (drawer.current?.open) { drawer.current.close(); setDrawerOpen(false); }
    else { drawer.current?.showModal(); setDrawerOpen(true); }
  };
  const sidebarProps = { items: menu.data ?? [], pending: menu.isPending, error: menu.isError, refreshing: menu.isFetching, onRefresh: () => { void menu.refetch(); }, onExpand: () => setCollapsed(false) };
  const brand = (mini = false) => <Link to="/admin" className={cn("flex h-[72px] shrink-0 items-center justify-center border-b border-border px-5", mini && "px-2")} aria-label="V2V Bandhan dashboard">
    <img src={logoUrl} alt="V2V Bandhan" className={cn("h-14 w-full object-contain", mini && "h-10")}/>
  </Link>;
  return <div className="admin-theme min-h-screen bg-background text-foreground">
    <aside id="admin-sidebar" data-testid="desktop-sidebar" data-collapsed={collapsed} className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex", collapsed ? "w-20" : "w-64")}>
      {brand(collapsed)}
      <AdminSidebar {...sidebarProps} collapsed={collapsed}/>
      <div className="flex items-center gap-2 border-t border-border p-5 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0"/>{!collapsed && <span>Secure admin workspace</span>}</div>
    </aside>
    <div className={cn("flex min-h-screen min-w-0 flex-col transition-[margin] duration-200", collapsed ? "lg:ml-20" : "lg:ml-64")}>
      <AdminHeader onToggle={toggle} expanded={mobile ? drawerOpen : !collapsed} controls={mobile ? "admin-mobile-sidebar" : "admin-sidebar"} onLogout={logout} onProfile={() => setProfileOpen(true)} items={menu.data ?? []}/>
      <main id="admin-content" className="relative min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        {fetching > 0 && <div role="status" className="absolute right-4 top-0 flex items-center gap-2 rounded-b-lg border border-t-0 border-border bg-card px-3 py-1 text-xs text-primary md:right-8"><LoaderCircle aria-hidden="true" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"/>Loading page…</div>}
        <div key={adminPageIdentity(location.pathname,location.search)} className="admin-page-enter"><AdminBreadcrumbContext.Provider value={adminBreadcrumbs(menu.data ?? [], location.pathname, location.search)}><Outlet/></AdminBreadcrumbContext.Provider></div>
      </main>
      <AdminFooter/>
    </div>
    <dialog id="admin-mobile-sidebar" ref={drawer} aria-label="Admin menu" onCancel={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} onClick={event => { if (event.target === event.currentTarget) { drawer.current?.close(); setDrawerOpen(false); } }} className="admin-theme fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-none w-80 max-w-[85vw] border-0 bg-card p-0 text-foreground shadow-xl backdrop:bg-black/40">
      <div className="flex h-full flex-col"><div className="flex items-center border-b border-border"><div className="min-w-0 flex-1">{brand()}</div><Button variant="ghost" size="icon" className="mr-2" aria-label="Close sidebar" onClick={() => { drawer.current?.close(); setDrawerOpen(false); }}><X/></Button></div><AdminSidebar {...sidebarProps}/></div>
    </dialog>
    <Toaster richColors/>
    {profileOpen && <AccountProfile onClose={() => setProfileOpen(false)}/>}
  </div>;
}
