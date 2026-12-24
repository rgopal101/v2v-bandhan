import type { LucideIcon } from "lucide-react";

export function StatCard({ label, value, icon: Icon, detail }: { label: string; value?: number | string; icon: LucideIcon; detail?: string }) {
  return <article className="rounded-xl border border-border bg-card p-5 shadow-sm">
    <div className="flex items-center justify-between gap-3"><p className="text-sm font-medium text-muted-foreground">{label}</p><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5"/></span></div>
    <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">{value ?? "—"}</p>
    {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
  </article>;
}