import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useAdminUser } from "@/components/admin-gate";
import { Button } from "@/components/ui/button";

export function AccountProfile({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const user = useAdminUser();
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }} aria-label="My Profile" className="admin-theme m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-border bg-card p-6 text-foreground shadow-xl backdrop:bg-black/40">
    <header className="mb-6 flex items-center justify-between"><h2 className="text-xl font-semibold">My Profile</h2><Button variant="ghost" size="icon" aria-label="Close profile" onClick={onClose}><X/></Button></header>
    <dl className="grid gap-5 sm:grid-cols-2">{[["Name", user?.full_name || user?.name], ["Email", user?.email], ["Mobile", user?.mobile], ["Employee code", user?.emp_code], ["Role", user?.role?.replaceAll("_", " ")]].map(([label, value]) => <div key={label}><dt className="text-xs font-medium text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-sm">{value || "—"}</dd></div>)}</dl>
  </dialog>;
}