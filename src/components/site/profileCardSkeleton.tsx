export function ProfileCardSkeleton() {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft animate-pulse">
      {/* Image Section */}
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {/* Image Placeholder */}
        <div className="h-full w-full bg-muted" />

        {/* Favorite Button */}
        <div className="absolute right-3 top-3 h-9 w-9 rounded-full bg-muted-foreground/20" />

        {/* Bottom Overlay */}
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Name */}
        <div className="absolute bottom-4 left-4 right-4 space-y-2">
          <div className="h-5 w-40 rounded bg-white/30" />
          <div className="h-3 w-28 rounded bg-white/20" />
        </div>
      </div>

      {/* Content */}
      <div className="space-y-3 p-4">
        {/* Occupation */}
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-muted" />
          <div className="h-3 flex-1 rounded bg-muted" />
        </div>

        {/* Education */}
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-muted" />
          <div className="h-3 w-3/4 rounded bg-muted" />
        </div>

        {/* Location */}
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full bg-muted" />
          <div className="h-3 w-2/3 rounded bg-muted" />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2">
          <div className="h-3 w-24 rounded bg-muted" />
          <div className="h-3 w-20 rounded bg-muted" />
        </div>
      </div>
    </div>
  );
}