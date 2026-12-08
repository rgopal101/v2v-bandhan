
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";


const initialPlans = [
  { name: "Free", price: 0, members: 1542, features: 3 },
  { name: "Premium", price: 2499, members: 542, features: 8 },
  { name: "Gold", price: 4999, members: 218, features: 12 },
  { name: "Platinum", price: 9999, members: 97, features: 18 },
];

function Memberships() {
  const [plans, setPlans] = useState(initialPlans);
  const [editing, setEditing] = useState<number | null>(null);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Membership Plans</h1>
        <p className="text-muted-foreground text-sm">Manage pricing and features (demo only)</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {plans.map((p, i) => (
          <div key={p.name} className="rounded-2xl bg-card border border-border p-5 shadow-card-soft">
            <div className="text-xs uppercase tracking-wider text-primary font-bold">{p.name}</div>
            {editing === i ? (
              <input type="number" value={p.price} onChange={(e) => setPlans((l) => l.map((x, ix) => ix === i ? { ...x, price: +e.target.value } : x))} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-2xl font-bold" />
            ) : (
              <div className="mt-2 font-display text-3xl font-bold">₹{p.price.toLocaleString()}</div>
            )}
            <div className="text-xs text-muted-foreground mt-1">{p.members} active members</div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setEditing(editing === i ? null : i)} className="flex-1 rounded-lg border border-border py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1"><Pencil className="h-3 w-3" /> {editing === i ? "Save" : "Edit"}</button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-card border border-border p-6 shadow-card-soft overflow-x-auto">
        <h2 className="font-display text-lg font-bold mb-4">Plan comparison</h2>
        <table className="w-full text-sm">
          <thead className="bg-accent/40"><tr><th className="p-3 text-left">Plan</th><th className="p-3 text-left">Price</th><th className="p-3 text-left">Members</th><th className="p-3 text-left">Features</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody>
            {plans.map((p) => (
              <tr key={p.name} className="border-t border-border">
                <td className="p-3 font-semibold">{p.name}</td>
                <td className="p-3">₹{p.price.toLocaleString()}</td>
                <td className="p-3">{p.members}</td>
                <td className="p-3">{p.features}</td>
                <td className="p-3 text-right">
                  <button className="inline-grid h-8 w-8 place-items-center rounded-lg hover:bg-accent"><Pencil className="h-4 w-4" /></button>
                  <button className="inline-grid h-8 w-8 place-items-center rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Memberships;
