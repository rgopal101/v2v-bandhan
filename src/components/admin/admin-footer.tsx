export function AdminFooter() {
  return <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border px-5 py-5 text-xs text-muted-foreground md:px-8">
    <span>© {new Date().getFullYear()} V2V Bandhan. All rights reserved.</span>
    <span>Administration portal</span>
  </footer>;
}