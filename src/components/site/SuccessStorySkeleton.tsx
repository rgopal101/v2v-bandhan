export function SuccessStrorySkeleton() {
  return (
    <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft animate-pulse">
      {/* Image */}
      <div className="aspect-[5/4] bg-muted" />

      {/* Content */}
      <div className="p-5">
        {/* Married in */}
        <div className="flex items-center gap-2">
          <div className="h-3.5 w-3.5 rounded-full bg-muted" />
          <div className="h-3 w-36 rounded bg-muted" />
        </div>

        {/* Title */}
        <div className="mt-3 h-6 w-3/4 rounded bg-muted" />

        {/* Message */}
        <div className="mt-4 space-y-2">
          <div className="h-3 rounded bg-muted" />
          <div className="h-3 rounded bg-muted" />
          <div className="h-3 w-4/5 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}