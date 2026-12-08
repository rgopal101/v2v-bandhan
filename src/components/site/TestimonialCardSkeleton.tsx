export function TestimonialCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft animate-pulse">
      {/* Stars */}
      <div className="mb-3 flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-4 w-4 rounded-full bg-muted"
          />
        ))}
      </div>

      {/* Message */}
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-muted" />
        <div className="h-3 w-full rounded bg-muted" />
        <div className="h-3 w-5/6 rounded bg-muted" />
        <div className="h-3 w-4/6 rounded bg-muted" />
      </div>

      {/* Footer */}
      <div className="mt-4 border-t border-border pt-4">
        <div className="h-4 w-36 rounded bg-muted" />
        <div className="mt-2 h-3 w-20 rounded bg-muted" />
      </div>
    </div>
  );
}