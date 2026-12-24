import { X } from "lucide-react";
import type { ReactNode } from 'react';
import { Button } from "@/components/ui/button";
import type { AdminColumn, AdminRecord } from "./record-list";

type Props = { title: string; record: AdminRecord; fields: AdminColumn[]; onClose: () => void; children?: ReactNode };

export function AdminRecordView({ title, record, fields, onClose, children }: Props) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-label={title} className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl">
      <header className="mb-5 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold">{title}</h2><Button variant="ghost" size="icon" aria-label="Close details" onClick={onClose}><X/></Button></header>
      <dl className="grid gap-4 sm:grid-cols-2">{fields.map(field => <div key={field.key} className="border-b border-border pb-3"><dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{field.label}</dt><dd className="mt-1 whitespace-pre-wrap break-words text-sm">{field.render ? field.render(record) : record[field.key] == null || record[field.key] === "" ? "—" : String(record[field.key])}</dd></div>)}</dl>
      {children}
    </section>
  </div>;
}
