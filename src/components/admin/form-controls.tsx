import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlatpickrInput } from "@/components/ui/flatpickr-input";

const controlClass = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

type FieldProps = {
  label: string;
  value: unknown;
  onChange: (value: string) => void;
  type?: "text" | "email" | "password" | "number" | "date" | "time" | "datetime-local" | "textarea";
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
  options?: string[];
  placeholder?: string;
  autoComplete?: string;
};

export function AdminField({ label, value, onChange, type = "text", required = false, min, max, step, options, placeholder, autoComplete }: FieldProps) {
  const shared = { required, value: String(value ?? ""), placeholder, "aria-label": label };
  const pickerType = type === "date" || type === "time" || type === "datetime-local" ? type : null;
  return <label className="min-w-0 text-xs font-semibold text-muted-foreground">
    {label}{required ? " *" : ""}
    {options ? <select {...shared} onChange={event => onChange(event.target.value)} className={controlClass}>
      <option value="">— Select —</option>
      {options.map(option => <option key={option} value={option}>{option}</option>)}
    </select> : type === "textarea" ? <textarea {...shared} rows={4} onChange={event => onChange(event.target.value)} className={controlClass}/> : pickerType ? <FlatpickrInput {...shared} pickerType={pickerType} onChange={onChange} autoComplete={autoComplete} className={controlClass}/> : <input {...shared} type={type} min={min} max={max} step={step} autoComplete={autoComplete} onChange={event => onChange(event.target.value)} className={controlClass}/>}
  </label>;
}

type FormProps = {
  title: string;
  children: ReactNode;
  saving: boolean;
  error?: string;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
};

export function AdminForm({ title, children, saving, error, onSubmit, onCancel }: FormProps) {
  return <form onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm">
    <div className="mb-5 flex items-center justify-between gap-3">
      <h1 className="font-display text-xl font-bold">{title}</h1>
      <Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={onCancel}><X/></Button>
    </div>
    {error && <p role="alert" className="mb-4 border-l-4 border-destructive bg-destructive/10 p-3 text-sm">{error}</p>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>
    <div className="mt-5 flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      <Button disabled={saving}>{saving ? "Saving…" : "Save record"}</Button>
    </div>
  </form>;
}
