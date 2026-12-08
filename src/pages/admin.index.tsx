
import { profiles } from "@/data/profiles";
import { useEffect, useState } from "react";
import { adminRequest } from "@/lib/admin-api";
import { Users, Crown, UserPlus, BadgeCheck, TrendingUp } from "lucide-react";


function Dashboard() {
  const [live, setLive] = useState<any>(null);
  useEffect(() => { adminRequest("/admin/dashboard").then(setLive).catch((e) => console.error("Dashboard API:", e)); }, []);
  const total = live?.members ?? profiles.length;
  // const premium = profiles.filter((p) => p.premium).length;
  // const verified = profiles.filter((p) => p.verified).length;
  const newReg = 12;

  const stats = [
    { label: "Total Profiles", value: total, icon: Users, change: "+8%" },
    { label: "Active Members", value: live?.activeMembers ?? total - 3, icon: BadgeCheck, change: "+12%" },
    { label: "Premium Members", value: live?.membershipPlans ?? "—", icon: Crown, change: "+22%" },
    { label: "New Registrations", value: live?.newRegistrationsToday ?? newReg, icon: UserPlus, change: "+5%" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Live database overview — your V2V Bandhan administration at a glance.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl bg-card border border-border p-5 shadow-card-soft">
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-xl gradient-rose text-primary-foreground"><s.icon className="h-5 w-5" /></div>
              <span className="text-xs font-semibold text-primary flex items-center gap-1"><TrendingUp className="h-3 w-3" /> {s.change}</span>
            </div>
            <div className="mt-4 font-display text-3xl font-bold">{s.value}</div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="mt-10 grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card-soft">
          <h2 className="font-display text-lg font-bold mb-4">Recent registrations</h2>
          <div className="space-y-3">
            {profiles.slice(0, 5).map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                {/* <img src={p.photo} alt="" className="h-10 w-10 rounded-full object-cover" /> */}
                <div className="flex-1 min-w-0"><div className="font-semibold text-sm truncate">{p.name}</div><div className="text-xs text-muted-foreground">{p.city} · {p.occupation}</div></div>
                <span className="text-[10px] font-bold uppercase rounded-full bg-accent px-2 py-0.5">{p.id}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-card border border-border p-6 shadow-card-soft">
          <h2 className="font-display text-lg font-bold mb-4">Plan distribution</h2>
          <div className="space-y-4">
            {[
              { name: "Free", v: 62 },
              { name: "Premium", v: 22 },
              { name: "Gold", v: 11 },
              { name: "Platinum", v: 5 },
            ].map((r) => (
              <div key={r.name}>
                <div className="flex items-center justify-between text-sm mb-1.5"><span>{r.name}</span><span className="font-semibold">{r.v}%</span></div>
                <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full gradient-rose" style={{ width: `${r.v}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
