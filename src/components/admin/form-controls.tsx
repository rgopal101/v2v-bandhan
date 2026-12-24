import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlatpickrInput } from "@/components/ui/flatpickr-input";
import { PageHeader } from "@/components/admin/page-header";

const controlClass = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm font-normal text-foreground outline-none focus:ring-2 focus:ring-ring";

type FieldProps = {
  label: string;
  value: unknown;
  onChange: (value: string) => void;
  type?: "text" | "email" | "password" | "number" | "date" | "time" | "datetime-local" | "textarea";
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
  options?: (string | { value: string; label: string })[];
  disabled?: boolean;
  placeholder?: string;
  autoComplete?: string;
};

export function AdminField({ label, value, onChange, type = "text", required = false, min, max, step, options, disabled, placeholder, autoComplete }: FieldProps) {
  const shared = { required, disabled, value: String(value ?? ""), placeholder, "aria-label": label };
  const choices = options?.map(option => typeof option === "string" ? { value: option, label: option } : option);
  const current = String(value ?? "");
  const pickerType = type === "date" || type === "time" || type === "datetime-local" ? type : null;
  return <label className="min-w-0 text-sm font-medium text-foreground">
    {label}{required ? " *" : ""}
    {options ? <select {...shared} onChange={event => onChange(event.target.value)} className={controlClass}>
      <option value="">{placeholder || "— Select —"}</option>
      {current && !choices?.some(option => option.value === current) && <option value={current}>Current value: {current}</option>}
      {choices?.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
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
  return <section>
    <PageHeader title={title} description="Complete the details below, then save your changes."/>
    <form onSubmit={onSubmit} className="rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
    <div className="mb-5 flex items-center justify-between gap-3">
      <div><h2 className="text-base font-semibold">Record details</h2><p className="mt-1 text-xs text-muted-foreground">Fields marked * are required.</p></div>
      <Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={onCancel}><X/></Button>
    </div>
    {error && <p role="alert" className="mb-4 border-l-4 border-destructive bg-destructive/10 p-3 text-sm">{error}</p>}
    <div className="grid gap-x-6 gap-y-5 md:grid-cols-2">{children}</div>
    <div className="mt-6 flex justify-end gap-2 border-t border-border pt-5">
      <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      <Button disabled={saving}>{saving ? "Saving…" : "Save record"}</Button>
    </div>
  </form></section>;
}
