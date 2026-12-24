import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { adminResponse } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Users, Crown, UserPlus, BadgeCheck, RefreshCw, ArrowUpRight, Clock3, Plus, ContactRound } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { StatCard } from "@/components/admin/stat-card";
import { useAdminUser } from "@/components/admin-gate";
import { safeMenuDestination, type AdminMenuItem } from "@/lib/admin-menu";

type Overview = { members: number; activeMembers: number; membershipPlans: number; pendingRegistrations: number; employees: number; newRegistrationsToday: number; newProfilesToday: number };
type Registration = { id: number; first_name: string; last_name: string; status: string; created_at: string; profile_id: string };
type RecentUser = { id: number; full_name: string; email: string; active_status: string | number };

function destinations(items: AdminMenuItem[]): AdminMenuItem[] { return items.flatMap(item => [item, ...destinations(item.children)]); }

export default function Dashboard() {
  const user = useAdminUser();
  const overview = useQuery({ queryKey: ["admin-overview"], queryFn: () => adminResponse<Overview>("/admin/dashboard"), retry: false });
  const registrations = useQuery({ queryKey: ["admin-recent-registrations"], queryFn: () => adminResponse<Registration[]>("/admin/registrations?page=1&limit=5"), retry: false });
  const recentUsers = useQuery({ queryKey: ["admin-recent-users"], queryFn: () => adminResponse<RecentUser[]>("/admin/users?page=1&limit=5"), enabled: user?.role === "master_admin", retry: false });
  const menu = useQuery({ queryKey: ["admin-menu"], queryFn: async () => (await adminResponse<AdminMenuItem[]>("/admin/menu")).data, retry: false });
  const live = overview.data?.data;
  const recent = registrations.data?.data ?? [];
  const links = destinations(menu.data ?? []).filter(item => safeMenuDestination(item.to));
  const quickActions = links.filter(item => /^add\b/i.test(item.label)).slice(0, 4);
  const registrationLink = links.find(item => safeMenuDestination(item.to) === "/admin/registration_list");
  const stats = [
    { label: "Total Users", value: live?.employees, icon: Users, detail: "Staff accounts" },
    { label: "Total Members", value: live?.members, icon: ContactRound, detail: "Registered member profiles" },
    { label: "Active Members", value: live?.activeMembers, icon: BadgeCheck, detail: "Currently active profiles" },
    { label: "Pending Registrations", value: live?.pendingRegistrations, icon: Clock3, detail: "Awaiting completion" },
  ];
  return <section className="space-y-6">
    <PageHeader title="Dashboard" description={`Welcome${user?.full_name ? `, ${user.full_name}` : " back"}. Here is the latest overview of your workspace.`} actions={<Button variant="outline" aria-label="Refresh overview" onClick={() => { void overview.refetch(); void registrations.refetch(); if (user?.role === "master_admin") void recentUsers.refetch(); }}><RefreshCw/>Refresh overview</Button>}/>
    {overview.error && <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">{overview.error instanceof Error ? overview.error.message : "Overview unavailable."}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(stat => <StatCard key={stat.label} {...stat}/>)}</div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <section className="min-w-0 rounded-xl border border-border bg-card shadow-sm">
        <header className="flex items-center justify-between gap-3 border-b border-border p-5"><div><h2 className="text-base font-semibold">Recent registrations</h2><p className="mt-1 text-xs text-muted-foreground">Latest records from your registration list</p></div>{registrationLink && <Link to={safeMenuDestination(registrationLink.to)!} className="inline-flex items-center gap-1 text-xs font-medium text-primary">View all<ArrowUpRight className="h-3.5 w-3.5"/></Link>}</header>
        <div className="overflow-x-auto"><table aria-label="Recent registrations" className="bootstrap-table w-full text-left text-sm"><thead><tr><th scope="col" className="px-5 py-3 text-xs font-semibold">Member</th><th scope="col" className="px-5 py-3 text-xs font-semibold">Received</th><th scope="col" className="px-5 py-3 text-xs font-semibold">Status</th></tr></thead><tbody>
          {registrations.isPending ? <tr><td colSpan={3} className="p-8 text-center text-sm text-muted-foreground">Loading registrations…</td></tr> : registrations.error ? <tr><td colSpan={3} className="p-8 text-center text-sm text-destructive">Registrations unavailable.</td></tr> : recent.length ? recent.map(record => <tr key={record.id}><td className="px-5 py-4"><p className="font-medium">{record.first_name} {record.last_name}</p><p className="mt-1 text-xs text-muted-foreground">{record.profile_id || record.id}</p></td><td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">{record.created_at || "—"}</td><td className="px-5 py-4"><span className="rounded-md bg-muted px-2 py-1 text-xs font-medium">{record.status || "—"}</span></td></tr>) : <tr><td colSpan={3} className="p-8 text-center text-sm text-muted-foreground">No registrations found.</td></tr>}
        </tbody></table></div>
      </section>
      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card p-5 shadow-sm"><h2 className="text-base font-semibold">Quick actions</h2><p className="mt-1 text-xs text-muted-foreground">Shortcuts to your assigned pages</p><div className="mt-4 grid gap-2">{quickActions.length ? quickActions.map(item => <Link key={item.id} to={safeMenuDestination(item.to)!} className="flex items-center justify-between rounded-lg border border-border px-3 py-3 text-sm font-medium transition-colors hover:border-primary/30 hover:bg-accent"><span className="flex items-center gap-2"><Plus className="h-4 w-4 text-primary"/>{item.label}</span><ArrowUpRight className="h-4 w-4 text-muted-foreground"/></Link>) : <p className="py-3 text-sm text-muted-foreground">No add shortcuts are assigned to your account.</p>}</div></section>
        <section className="rounded-xl border border-border bg-card p-5 shadow-sm"><h2 className="text-base font-semibold">Today at a glance</h2><div className="mt-4 space-y-4">{[{ label: "New registrations", value: live?.newRegistrationsToday, icon: UserPlus }, { label: "New profiles", value: live?.newProfilesToday, icon: Users }, { label: "Membership plans", value: live?.membershipPlans, icon: Crown }].map(item => <div key={item.label} className="flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm text-muted-foreground"><item.icon className="h-4 w-4"/>{item.label}</span><span className="text-sm font-semibold tabular-nums">{item.value ?? "—"}</span></div>)}</div></section>
      </div>
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-border bg-card p-5 shadow-sm"><h2 className="text-base font-semibold">Recent activity</h2><p className="mt-1 text-xs text-muted-foreground">Recent registration events</p><div className="mt-4 divide-y divide-border">{recent.length ? recent.map(record => <div key={record.id} className="flex gap-3 py-3"><span className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"><UserPlus className="h-4 w-4"/></span><div><p className="text-sm"><span className="font-medium">{record.first_name} {record.last_name}</span> registered a profile.</p><p className="mt-1 text-xs text-muted-foreground">{record.created_at || "Date unavailable"}</p></div></div>) : <p className="py-5 text-sm text-muted-foreground">{registrations.isPending ? "Loading activity…" : registrations.error ? "Activity unavailable." : "No recent registration activity."}</p>}</div></section>
      {user?.role === "master_admin" && <section className="rounded-xl border border-border bg-card p-5 shadow-sm"><h2 className="text-base font-semibold">Recent users</h2><p className="mt-1 text-xs text-muted-foreground">Latest staff accounts</p><div className="mt-4 divide-y divide-border">{recentUsers.data?.data?.length ? recentUsers.data.data.map(record => <div key={record.id} className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">{(record.full_name || "U").slice(0, 1)}</span><div className="min-w-0"><p className="truncate text-sm font-medium">{record.full_name || `User ${record.id}`}</p><p className="mt-1 truncate text-xs text-muted-foreground">{record.email || "—"}</p></div></div>) : <p className="py-5 text-sm text-muted-foreground">{recentUsers.isPending ? "Loading users…" : recentUsers.error ? "Users unavailable." : "No users found."}</p>}</div></section>}
    </div>
  </section>;
}
