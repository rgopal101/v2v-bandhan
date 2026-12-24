import { LoaderCircle } from "lucide-react";

export function AdminLoader({ label = "Loading page…" }: { label?: string }) {
  return <div role="status" className="flex items-center justify-center gap-3 rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
    <span className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none"/></span>
    <div><p className="text-sm font-medium text-foreground">{label}</p><p className="mt-0.5 text-xs text-muted-foreground">Please wait a moment</p></div>
  </div>;
}