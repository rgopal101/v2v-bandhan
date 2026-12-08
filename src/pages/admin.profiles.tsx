import { useState } from "react";
import { profiles as initial, type Profile } from "@/data/profiles";
import { Pencil, Trash2, Plus, X, Search } from "lucide-react";

function AdminProfiles() {
  const [list, setList] = useState<Profile[]>(initial);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Profile | null>(null);
  const [creating, setCreating] = useState(false);

  const filtered = list.filter((p) =>
    `${p.name} ${p.id} ${p.city}`.toLowerCase().includes(q.toLowerCase())
  );

  const save = (p: Profile) => {
    setList((l) => l.some((x) => x.id === p.id) ? l.map((x) => x.id === p.id ? p : x) : [p, ...l]);
    setEditing(null);
    setCreating(false);
  };

  const remove = (id: string) => setList((l) => l.filter((x) => x.id !== id));

  const newProfile: Profile = {
    id: `MP${1000 + list.length + 1}`,
    user_id: "",
    preference: "",
    name: "",
    photo_privacy: "",
    photo_class: "",
    first_name: "",
    last_name: "",
    age: 25,
    gender: "Female",
    religion: "Hindu",
    caste: "",
    sub_caste: null,
    education: "",
    occupation: "",
    height: "",
    marital_status: "Never Married",
    mother_tongue: "Hindi",
    diet: "",
    smoking: "",
    drinking: "",
    family_status: "",
    employed_in: "",
    body_type: "",
    physical_status: "",
    complexion: "",
    dosh_type: "",
    country: "India",
    state: "",
    city: "",
    profile_photo: "",
    status: "active",
    created_at: new Date().toISOString(),
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div><h1 className="font-display text-3xl font-bold">Manage Profiles</h1><p className="text-muted-foreground text-sm">{list.length} total · demo data only</p></div>
        <button onClick={() => setCreating(true)} className="inline-flex items-center gap-2 rounded-full gradient-rose px-5 py-2.5 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> Add Profile</button>
      </div>

      <div className="mb-4 flex items-center gap-2 rounded-xl border border-input bg-card px-3 py-2 max-w-md">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search profiles" className="w-full bg-transparent text-sm focus:outline-none" />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-card-soft">
        <table className="w-full text-sm">
          <thead className="bg-accent/40">
            <tr>
              <th className="p-4 text-left">Profile</th>
              <th className="p-4 text-left">Age</th>
              <th className="p-4 text-left">Religion</th>
              <th className="p-4 text-left">City</th>
              <th className="p-4 text-left">Occupation</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-border hover:bg-muted/40">
                <td className="p-4">
                  <div className="flex items-center gap-3"><img src={p.profile_photo} alt="" className="h-10 w-10 rounded-full object-cover" /><div><div className="font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.id}</div></div></div>
                </td>
                <td className="p-4">{p.age}</td>
                <td className="p-4">{p.religion}</td>
                <td className="p-4">{p.city}</td>
                <td className="p-4">{p.occupation}</td>
                <td className="p-4 text-right">
                  <button onClick={() => setEditing(p)} className="inline-grid h-8 w-8 place-items-center rounded-lg hover:bg-accent" aria-label={`Edit ${p.name}`}><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(p.id)} className="inline-grid h-8 w-8 place-items-center rounded-lg hover:bg-destructive/10 text-destructive" aria-label={`Delete ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No profiles found.</td></tr>}
          </tbody>
        </table>
      </div>

      {(editing || creating) && (
        <ProfileForm
          initial={editing ?? newProfile}
          onSave={save}
          onClose={() => { setEditing(null); setCreating(false); }}
        />
      )}
    </div>
  );
}

function ProfileForm({ initial, onSave, onClose }: { initial: Profile; onSave: (p: Profile) => void; onClose: () => void }) {
  const [p, setP] = useState<Profile>(initial);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setP((current) => ({ ...current, [key]: value }));

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-background/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-card border border-border shadow-elegant max-h-[90vh] overflow-auto">
        <div className="sticky top-0 bg-card border-b border-border p-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{initial.name ? `Edit ${initial.name}` : "Add new profile"}</h2>
          <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-accent" aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); onSave({ ...p, first_name: p.name.trim().split(/\\s+/)[0] ?? "", last_name: p.name.trim().split(/\\s+/).slice(1).join(" ") }); }} className="p-6 grid sm:grid-cols-2 gap-4">
          <F label="Profile ID"><input value={p.id} onChange={(e) => set("id", e.target.value)} className="inp" /></F>
          <F label="Name"><input required value={p.name} onChange={(e) => set("name", e.target.value)} className="inp" /></F>
          <F label="Gender"><select value={p.gender} onChange={(e) => set("gender", e.target.value)} className="inp"><option>Female</option><option>Male</option></select></F>
          <F label="Age"><input type="number" min="18" value={p.age} onChange={(e) => set("age", Number(e.target.value))} className="inp" /></F>
          <F label="Religion"><input value={p.religion} onChange={(e) => set("religion", e.target.value)} className="inp" /></F>
          <F label="Caste"><input value={p.caste} onChange={(e) => set("caste", e.target.value)} className="inp" /></F>
          <F label="Sub-caste"><input value={p.sub_caste ?? ""} onChange={(e) => set("sub_caste", e.target.value || null)} className="inp" /></F>
          <F label="City"><input value={p.city} onChange={(e) => set("city", e.target.value)} className="inp" /></F>
          <F label="State"><input value={p.state} onChange={(e) => set("state", e.target.value)} className="inp" /></F>
          <F label="Country"><input value={p.country} onChange={(e) => set("country", e.target.value)} className="inp" /></F>
          <F label="Education"><input value={p.education} onChange={(e) => set("education", e.target.value)} className="inp" /></F>
          <F label="Occupation"><input value={p.occupation} onChange={(e) => set("occupation", e.target.value)} className="inp" /></F>
          <F label="Height"><input value={p.height} onChange={(e) => set("height", e.target.value)} className="inp" /></F>
          <F label="Marital status"><input value={p.marital_status} onChange={(e) => set("marital_status", e.target.value)} className="inp" /></F>
          <F label="Mother tongue"><input value={p.mother_tongue} onChange={(e) => set("mother_tongue", e.target.value)} className="inp" /></F>
          <F label="Profile photo URL"><input value={p.profile_photo} onChange={(e) => set("profile_photo", e.target.value)} className="inp" /></F>
          <F label="Partner preference"><input value={p.preference} onChange={(e) => set("preference", e.target.value)} className="inp" /></F>
          <F label="Status"><select value={p.status} onChange={(e) => set("status", e.target.value)} className="inp"><option value="active">Active</option><option value="inactive">Inactive</option><option value="pending">Pending</option></select></F>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-4">
            <button type="button" onClick={onClose} className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold">Cancel</button>
            <button className="rounded-full gradient-rose px-5 py-2.5 text-sm font-bold text-primary-foreground">Save Profile</button>
          </div>
        </form>
      </div>
      <style>{`.inp{width:100%;border-radius:0.75rem;border:1px solid var(--input);background:var(--background);padding:.6rem .75rem;font-size:.875rem;color:var(--foreground)}`}</style>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span><div className="mt-1">{children}</div></label>;
}

export default AdminProfiles;
