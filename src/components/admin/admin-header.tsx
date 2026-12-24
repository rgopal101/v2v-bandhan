import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, LogOut, PanelLeft, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminUser } from "@/components/admin-gate";
import { safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";

function flatMenu(items: AdminMenuItem[]): AdminMenuItem[] {
  return items.flatMap(item => [item, ...flatMenu(item.children)]).filter(item => safeMenuDestination(item.to));
}

export function AdminHeader({ onToggle, expanded, controls, onLogout, onProfile, items }: { onToggle: () => void; expanded: boolean; controls: string; onLogout: () => void; onProfile: () => void; items: AdminMenuItem[] }) {
  const user = useAdminUser();
  const name = user?.full_name || user?.name || "Administrator";
  const role = user?.role === "master_admin" ? "Master Administrator" : "Administrator";
  const initials = name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("");
  const [search, setSearch] = useState("");
  const profile = useRef<HTMLDetailsElement>(null);
  const results = flatMenu(items).filter(item => item.label.toLowerCase().includes(search.toLowerCase())).slice(0, 8);
  return <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 md:px-8">
    <div className="flex min-w-0 items-center gap-3">
      <Button type="button" variant="ghost" size="icon" aria-label="Toggle sidebar" aria-controls={controls} aria-expanded={expanded} onClick={onToggle}><PanelLeft className="h-5 w-5"/></Button>
      <Link to="/admin" className="min-w-0"><span className="block truncate text-sm font-semibold">V2V Bandhan</span><span className="block text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Administration</span></Link>
    </div>
    <div className="flex items-center gap-4">
      <div className="relative hidden md:block">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground"/>
        <input aria-label="Search admin pages" placeholder="Search pages…" value={search} onChange={event => setSearch(event.target.value)} onKeyDown={event => { if (event.key === "Escape") setSearch(""); }} className="h-9 w-52 rounded-lg border border-input bg-muted/40 pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-ring"/>
        {search && <div className="absolute right-0 top-11 w-72 rounded-xl border border-border bg-card p-2 shadow-lg">
          {results.length ? results.map(item => <Link key={item.id} to={safeMenuDestination(item.to)!} onClick={() => setSearch("")} className="block rounded-md px-3 py-2 text-sm hover:bg-accent">{item.label}</Link>) : <p className="px-3 py-2 text-xs text-muted-foreground">No assigned pages match.</p>}
        </div>}
      </div>
      <details ref={profile} className="relative" onKeyDown={event => { if (event.key === "Escape" && profile.current) profile.current.open = false; }}>
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{initials}</span>
          <span className="hidden lg:block"><span className="block max-w-40 truncate text-xs font-semibold">{name}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{role}</span></span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground"/>
        </summary>
        <div className="absolute right-0 top-12 w-64 rounded-xl border border-border bg-card p-2 shadow-lg">
          <div className="border-b border-border px-3 py-3"><p className="truncate text-sm font-semibold">{name}</p><p className="mt-1 text-xs text-muted-foreground">{role}</p></div>
          <button type="button" onClick={() => { if (profile.current) profile.current.open = false; onProfile(); }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-accent"><UserRound className="h-4 w-4"/>My Profile</button>
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-destructive hover:bg-destructive/5"><LogOut className="h-4 w-4"/>Logout</button>
        </div>
      </details>
    </div>
  </header>;
}