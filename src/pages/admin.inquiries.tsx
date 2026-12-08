
import { useState } from "react";
import { Mail, Trash2, CheckCircle2 } from "lucide-react";


const seed = [
  { id: 1, name: "Anjali Sharma", email: "anjali@example.com", subject: "Membership help", date: "2026-06-15", read: false, msg: "I'd like to know more about upgrading to Platinum." },
  { id: 2, name: "Rohan Mehta", email: "rohan@example.com", subject: "Profile verification", date: "2026-06-14", read: true, msg: "How long does ID verification usually take?" },
  { id: 3, name: "Sneha Iyer", email: "sneha@example.com", subject: "Partnership", date: "2026-06-13", read: false, msg: "We'd like to partner for a wedding showcase." },
  { id: 4, name: "Karan Patel", email: "karan@example.com", subject: "Refund query", date: "2026-06-11", read: true, msg: "Requesting a refund on my recent purchase." },
];

function Inquiries() {
  const [list, setList] = useState(seed);
  const [open, setOpen] = useState(seed[0]);
  return (
    <div>
      <div className="mb-6"><h1 className="font-display text-3xl font-bold">Contact Inquiries</h1><p className="text-muted-foreground text-sm">{list.filter((i) => !i.read).length} unread of {list.length}</p></div>
      <div className="grid lg:grid-cols-[380px_1fr] gap-5">
        <div className="rounded-2xl bg-card border border-border divide-y divide-border overflow-hidden">
          {list.map((i) => (
            <button key={i.id} onClick={() => { setOpen(i); setList((l) => l.map((x) => x.id === i.id ? { ...x, read: true } : x)); }} className={`block w-full text-left p-4 hover:bg-accent/40 ${open.id === i.id ? "bg-accent/50" : ""}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-sm truncate">{i.name}</span>
                {!i.read && <span className="h-2 w-2 rounded-full gradient-rose shrink-0" />}
              </div>
              <div className="text-xs text-muted-foreground truncate">{i.subject}</div>
              <div className="text-[10px] text-muted-foreground/70 mt-1">{i.date}</div>
            </button>
          ))}
        </div>
        <div className="rounded-2xl bg-card border border-border p-6 shadow-card-soft">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-display text-xl font-bold">{open.subject}</h2>
              <div className="text-sm text-muted-foreground mt-1">From <span className="font-semibold text-foreground">{open.name}</span> · {open.email}</div>
            </div>
            <div className="flex gap-2">
              <button className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"><CheckCircle2 className="h-3.5 w-3.5" /> Mark resolved</button>
              <button onClick={() => setList((l) => l.filter((x) => x.id !== open.id))} className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 text-destructive px-3 py-1.5 text-xs font-semibold"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
            </div>
          </div>
          <p className="mt-6 text-sm text-foreground/90 leading-relaxed">{open.msg}</p>
          <div className="mt-8 pt-6 border-t border-border">
            <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Reply</h3>
            <textarea rows={4} placeholder="Type your response..." className="w-full rounded-xl border border-input bg-background p-3 text-sm" />
            <button className="mt-3 rounded-full gradient-rose px-5 py-2 text-sm font-bold text-primary-foreground">Send Reply</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Inquiries;
