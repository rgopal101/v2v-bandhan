import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Users, ChevronDown, Database, RefreshCw, MapPin, Tags, Settings, Crown, FileText, MessageSquare, Activity } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { isMenuDestinationActive, isMenuItemActive, safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function menuIcon(item: AdminMenuItem) {
  const text = `${item.icon} ${item.label}`.toLowerCase();
  if (/dash/.test(text)) return LayoutDashboard;
  if (/location|country|state|city/.test(text)) return MapPin;
  if (/tag/.test(text)) return Tags;
  if (/menu|setting|permission/.test(text)) return Settings;
  if (/membership|plan/.test(text)) return Crown;
  if (/page|blog/.test(text)) return FileText;
  if (/lead|inquir|testimonial/.test(text)) return MessageSquare;
  if (/history|activity/.test(text)) return Activity;
  if (/user|member|registration/.test(text)) return Users;
  return Database;
}

export function SidebarMenuItem({ item, nested = false, open, onToggle, collapsed = false, onExpand }: { item: AdminMenuItem; nested?: boolean; open: boolean; onToggle: () => void; collapsed?: boolean; onExpand?: () => void }) {
  const location = useLocation();
  const menuId = useId();
  const to = safeMenuDestination(item.to);
  const active = isMenuDestinationActive(item.to, location.pathname, location.search);
  const groupActive = isMenuItemActive(item, location.pathname, location.search);
  const Icon = menuIcon(item);

  if (to) {
    return <Link
      to={to}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      data-testid={`admin-menu-${item.id}`}
      className={cn(
        "group flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        nested
          ? "min-h-10 py-2 text-[13px] text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          : "hover:bg-sidebar-accent hover:text-foreground",
        active && (nested
          ? "bg-primary/10 font-semibold text-primary hover:bg-primary/15 hover:text-primary"
          : "bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary"),
      )}
    >
      <Icon className={cn("shrink-0", nested ? "h-3.5 w-3.5" : "h-4 w-4")} />
      <span className={cn("min-w-0 flex-1 break-words", collapsed && "sr-only")}>{item.label}</span>
      {active && nested && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />}
    </Link>;
  }

  if (!item.children.length) {
    return <div className="rounded-lg px-3 py-2.5 text-sm font-semibold text-muted-foreground">
      {item.label}
      <span className="mt-0.5 block text-xs font-normal">This page is not available in this app.</span>
    </div>;
  }

  return <div className={cn("rounded-lg", groupActive && !nested && "bg-primary/[0.04]")}>
    <button
      type="button"
      aria-expanded={open}
      aria-controls={menuId}
      title={collapsed ? item.label : undefined}
      data-testid={`admin-menu-${item.id}`}
      onClick={() => { if (collapsed) onExpand?.(); onToggle(); }}
      className={cn(
        "flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[13px] font-semibold outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring",
        groupActive ? "text-primary" : "text-foreground",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true"/>
      <span className={cn("min-w-0 flex-1 break-words", collapsed && "sr-only")}>{item.label}</span>
      <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180", collapsed && "hidden")} aria-hidden="true" />
    </button>
    {open && !collapsed && <div id={menuId} className="ml-3 space-y-0.5 border-l border-primary/15 py-1 pl-2.5">
      <MenuEntries items={item.children} nested />
    </div>}
  </div>;
}

function MenuEntries({ items, nested = false, collapsed = false, onExpand }: { items: AdminMenuItem[]; nested?: boolean; collapsed?: boolean; onExpand?: () => void }) {
  const location = useLocation();
  const activeGroupId = items.find(item => item.children.length > 0 && isMenuItemActive(item, location.pathname, location.search))?.id ?? null;
  const [openId, setOpenId] = useState<number | null>(activeGroupId);

  useEffect(() => {
    if (activeGroupId !== null) setOpenId(activeGroupId);
  }, [activeGroupId]);

  return <>{items.map(item => <SidebarMenuItem
    key={item.id}
    item={item}
    nested={nested}
    collapsed={collapsed}
    onExpand={onExpand}
    open={openId === item.id}
    onToggle={() => setOpenId(current => current === item.id ? null : item.id)}
  />)}</>;
}


export function AdminSidebar({ items, pending, error, refreshing, onRefresh, collapsed = false, onExpand }: { items: AdminMenuItem[]; pending: boolean; error: boolean; refreshing: boolean; onRefresh: () => void; collapsed?: boolean; onExpand: () => void }) {
  return <nav aria-label="Admin navigation" className="min-h-0 flex-1 overflow-y-auto px-3 pb-5">
    <div className={cn("mb-3 mt-5 flex items-center justify-between px-3", collapsed && "justify-center px-0")}>
      {!collapsed && <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</span>}
      <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Refresh menu" disabled={refreshing} onClick={onRefresh}><RefreshCw className="h-3.5 w-3.5"/></Button>
    </div>
    {pending ? <p role="status" className="px-3 text-xs">Loading menu…</p> : error ? <div role="alert" className="space-y-3 px-2 text-xs"><p>Admin menu could not be loaded.</p><Button variant="outline" size="sm" onClick={onRefresh}>Retry menu</Button></div> : !items.length ? <p className="px-3 text-xs text-muted-foreground">No menu entries are assigned to your account.</p> : <div className="space-y-1"><MenuEntries items={items} collapsed={collapsed} onExpand={onExpand}/></div>}
  </nav>;
}
