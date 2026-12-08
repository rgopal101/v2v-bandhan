import { useEffect, useState } from "react";
import { adminResponse } from "@/lib/admin-api";
import { Button } from "@/components/ui/button";
import { Users, Crown, UserPlus, BadgeCheck, RefreshCw } from "lucide-react";

type Overview = { members: number; activeMembers: number; membershipPlans: number; pendingRegistrations: number; employees: number; newRegistrationsToday: number; newProfilesToday: number };
type Registration = { id: number; first_name: string; last_name: string; status: string; created_at: string; profile_id: string };
export default function Dashboard() {
  const [live, setLive] = useState<Overview | null>(null);
  const [recent, setRecent] = useState<Registration[]>([]);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    let cancelled=false; setError("");setLive(null);setRecent([]);
    Promise.all([adminResponse<Overview>("/admin/dashboard"),adminResponse<Registration[]>("/admin/registrations")]).then(([overview,rows])=>{if(!cancelled){setLive(overview.data);setRecent(rows.data.slice(0,5));}}).catch(e=>{if(!cancelled)setError(e.message);});
    return()=>{cancelled=true;};
  }, [revision]);
  const stats=[{label:"Total Profiles",value:live?.members,icon:Users},{label:"Active Members",value:live?.activeMembers,icon:BadgeCheck},{label:"Membership Plans",value:live?.membershipPlans,icon:Crown},{label:"Registrations Today",value:live?.newRegistrationsToday,icon:UserPlus}];
  return <section className="space-y-6"><header className="flex items-center justify-between"><h1 className="font-display text-3xl font-bold">Dashboard</h1><Button variant="outline" size="icon" title="Refresh overview" aria-label="Refresh overview" onClick={()=>setRevision(v=>v+1)}><RefreshCw/></Button></header>
    {error && <p role="alert" className="border-l-4 border-destructive bg-destructive/10 p-4 text-sm">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map(s=><div key={s.label} className="rounded-lg border border-border bg-card p-5"><s.icon className="h-5 w-5 text-primary"/><div className="mt-4 font-display text-3xl font-bold">{s.value??"—"}</div><div className="mt-1 text-sm text-muted-foreground">{s.label}</div></div>)}</div>
    <section className="border-t border-border pt-6"><h2 className="mb-4 font-display text-xl font-bold">Recent registrations</h2>{recent.length?recent.map(r=><div key={r.id} className="flex flex-wrap justify-between gap-3 border-b border-border py-3"><div><p className="font-semibold">{r.first_name} {r.last_name}</p><p className="text-xs text-muted-foreground">{r.profile_id || r.id} · {r.created_at}</p></div><span className="text-sm text-muted-foreground">{r.status}</span></div>):<p className="text-sm text-muted-foreground">{error?"Registrations unavailable.":live?"No registrations found.":"Loading registrations…"}</p>}</section>
  </section>;
}
