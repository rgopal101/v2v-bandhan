
import { useState } from "react";
import { successStories } from "@/data/profiles";
import { Pencil, Trash2, Plus } from "lucide-react";


function AdminStories() {
  const [list, setList] = useState(successStories);
  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div><h1 className="font-display text-3xl font-bold">Success Stories</h1><p className="text-muted-foreground text-sm">Manage published couple stories</p></div>
        <button className="inline-flex items-center gap-2 rounded-full gradient-rose px-5 py-2.5 text-sm font-bold text-primary-foreground"><Plus className="h-4 w-4" /> Add Story</button>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((s) => (
          <div key={s.id} className="rounded-2xl bg-card border border-border overflow-hidden shadow-card-soft">
            <img src={s.image} alt={s.couple} className="aspect-[5/3] w-full object-cover" />
            <div className="p-5">
              <div className="text-xs text-muted-foreground">Married {s.year} · {s.city}</div>
              <h3 className="font-display text-lg font-bold mt-1">{s.couple}</h3>
              <p className="text-xs text-muted-foreground mt-2 line-clamp-2">"{s.quote}"</p>
              <div className="mt-4 flex gap-2">
                <button className="flex-1 rounded-lg border border-border py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1"><Pencil className="h-3 w-3" /> Edit</button>
                <button onClick={() => setList((l) => l.filter((x) => x.id !== s.id))} className="rounded-lg border border-destructive/30 text-destructive px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminStories;
