import type { FormEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FlatpickrInput } from "@/components/ui/flatpickr-input";
import { PageHeader } from "@/components/admin/page-header";
import { SearchableSelect } from "@/components/admin/searchable-select";

const controlClass = "mt-1 w-full rounded-sm border border-input bg-card px-3 py-2 text-sm font-normal text-foreground outline-none focus:ring-2 focus:ring-ring disabled:opacity-50";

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
  allowCustom?: boolean;
  error?: string;
  info?: string;
};

export function AdminField({ label, value, onChange, type = "text", required = false, min, max, step, options, disabled, placeholder, autoComplete, allowCustom, error, info }: FieldProps) {
  const shared = { required, disabled, value: String(value ?? ""), placeholder, "aria-label": label };
  const choices = options?.map(option => typeof option === "string" ? { value: option, label: option } : option);
  const current = String(value ?? "");
  const pickerType = type === "date" || type === "time" || type === "datetime-local" ? type : null;
  return <div className="min-w-0 text-xs font-semibold text-foreground">
    {label}{required ? " *" : ""}{info && <details className="relative ml-2 inline-block align-middle"><summary aria-label={`Information about ${label}`} title={info} className="cursor-pointer text-primary">ⓘ</summary><span className="absolute left-0 top-5 z-20 block w-56 border border-border bg-card p-3 text-xs font-normal shadow-lg">{info}</span></details>}
    {options ? <SearchableSelect label={label} value={current} options={choices ?? []} onChange={onChange} disabled={disabled} required={required} placeholder={placeholder} allowCustom={allowCustom}/> : type === "textarea" ? <textarea {...shared} rows={3} onChange={event => onChange(event.target.value)} className={controlClass}/> : pickerType ? <FlatpickrInput {...shared} pickerType={pickerType} onChange={onChange} autoComplete={autoComplete} className={controlClass}/> : <input {...shared} type={type} min={min} max={max} step={step} autoComplete={autoComplete} onChange={event => onChange(event.target.value)} className={controlClass}/>}
    {error && <p className="mt-1 text-xs font-normal text-destructive">{error}</p>}
  </div>;
}

type FormProps = {
  title: string;
  children: ReactNode;
  saving: boolean;
  error?: string;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
  noValidate?: boolean;
};

export function AdminForm({ title, children, saving, error, onSubmit, onCancel, noValidate }: FormProps) {
  return <section>
    <PageHeader title={title} description="Complete the details below, then save your changes."/>
    <form noValidate={noValidate} onSubmit={onSubmit} className="border border-border bg-card shadow-sm">
    <div className="flex items-center justify-between gap-3 border-b border-border bg-muted/50 px-5 py-3">
      <div><h2 className="text-base font-semibold">Record details</h2><p className="mt-1 text-xs text-muted-foreground">Fields marked * are required.</p></div>
      <Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={onCancel}><X/></Button>
    </div>
    {error && <p role="alert" className="mx-5 mt-4 border-l-4 border-destructive bg-destructive/10 p-3 text-sm">{error}</p>}
    <div className="grid gap-x-5 gap-y-3 p-5 md:grid-cols-2">{children}</div>
    <div className="flex justify-end gap-2 border-t border-border bg-muted/30 px-5 py-3">
      <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      <Button disabled={saving}>{saving ? "Saving…" : "Save record"}</Button>
    </div>
  </form></section>;
}
