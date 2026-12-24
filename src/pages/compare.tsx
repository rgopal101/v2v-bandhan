
import { SiteLayout, PageHeader } from "@/components/site/SiteLayout";
import { EmptyState } from "@/components/site/ProfileCard";
import { useLocalList } from "@/lib/local-store";
import { profiles } from "@/data/profiles";
import { X } from "lucide-react";


function Compare() {
  const compare = useLocalList("mp_compare", 4);
  const list = compare.items.map((id) => profiles.find((p) => p.id === id)).filter(Boolean) as any[];

  const rows: [string, (p: any) => string][] = [
    ["Profile ID", (p) => p.id],
    ["Age", (p) => `${p.age} yrs`],
    ["Height", (p) => p.height],
    ["Religion", (p) => p.religion],
    ["Caste", (p) => p.caste],
    ["Mother Tongue", (p) => p.motherTongue],
    ["Education", (p) => p.education],
    ["Occupation", (p) => p.occupation],
    ["Income", (p) => p.income],
    ["City", (p) => `${p.city}, ${p.state}`],
    ["Marital Status", (p) => p.maritalStatus],
  ];

  return (
    <SiteLayout>
      <PageHeader title="Compare Profiles" subtitle="Compare up to 4 profiles side-by-side." breadcrumb={[{ label: "Home", to: "/" }, { label: "Compare" }]} />
      <section className="container-page py-10">
        {list.length === 0 ? <EmptyState title="No profiles to compare" message="Add profiles using the Compare button on any profile page." /> : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card-soft">
            <table className="bootstrap-table w-full text-sm">
              <thead>
                <tr>
                  <th className="p-4 text-left bg-accent/40"></th>
                  {list.map((p) => (
                    <th key={p.id} className="p-4 text-left bg-accent/40 min-w-[200px]">
                      <div className="flex items-start gap-3">
                        <img src={p.photo} alt={p.name} className="h-14 w-14 rounded-xl object-cover" />
                        <div className="flex-1 min-w-0">
                          <div className="font-display font-bold truncate">{p.name}</div>
                          <div className="text-xs text-muted-foreground">{p.id}</div>
                        </div>
                        <button onClick={() => compare.remove(p.id)} className="grid h-6 w-6 place-items-center rounded-full hover:bg-background"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, get]) => (
                  <tr key={label} className="border-t border-border">
                    <td className="p-4 font-semibold text-muted-foreground">{label}</td>
                    {list.map((p) => <td key={p.id} className="p-4">{get(p)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </SiteLayout>
  );
}

export default Compare;
