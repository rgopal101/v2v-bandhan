import { useId, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

type Choice = { value: string; label: string };
export function SearchableSelect({ label, value, options, onChange, disabled, required, placeholder, allowCustom }: { label: string; value: string; options: Choice[]; onChange: (value: string) => void; disabled?: boolean; required?: boolean; placeholder?: string; allowCustom?: boolean }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const id = useId();
  const selected = options.find(option => option.value === value);
  const choices = value && !selected ? [{ value, label: allowCustom ? value : `Current value: ${value}` }, ...options] : options;
  return <div className="relative mt-1 w-full">
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild><Button id={id} type="button" role="combobox" aria-label={label} aria-required={required} aria-expanded={open} disabled={disabled} variant="outline" className="h-9 w-full justify-between rounded-sm bg-card px-3 font-normal shadow-none">
        <span className="truncate">{selected?.label || (value ? (allowCustom ? value : `Current value: ${value}`) : placeholder || `Select ${label.toLowerCase()}`)}</span><ChevronsUpDown className="text-muted-foreground"/>
      </Button></Popover.Trigger>
      <Popover.Portal><Popover.Content align="start" sideOffset={4} collisionPadding={12} className="admin-theme z-[100] w-[var(--radix-popover-trigger-width)] border border-border bg-popover text-popover-foreground shadow-lg">
        <Command label={`${label} choices`}>
          <div className="flex items-center gap-2 border-b border-border px-3"><Search className="h-4 w-4 text-muted-foreground"/><Command.Input value={search} onValueChange={setSearch} aria-label={`Search ${label.toLowerCase()}`} placeholder="Type to search…" className="h-10 min-w-0 w-full bg-transparent text-sm outline-none"/></div>
          <Command.List className="max-h-56 overflow-y-auto p-1"><Command.Empty className="p-4 text-center text-sm text-muted-foreground">No matching options.</Command.Empty>
            <Command.Item value="Clear selection" onSelect={() => { onChange(""); setOpen(false); }} className="cursor-pointer px-3 py-2 text-sm text-muted-foreground data-[selected=true]:bg-accent">Clear selection</Command.Item>
            {allowCustom && search.trim() && !choices.some(c => c.label.toLowerCase() === search.trim().toLowerCase()) && <Command.Item value={`Use ${search}`} onSelect={() => {onChange(search.trim());setOpen(false);}} className="cursor-pointer px-3 py-2 text-sm data-[selected=true]:bg-accent">Use "{search.trim()}"</Command.Item>}
            {choices.map(option => <Command.Item key={option.value} value={`${option.label} ${option.value}`} onSelect={() => { onChange(option.value); setOpen(false); }} className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground">{option.label}{option.value === value && <Check className="h-4 w-4 text-primary"/>}</Command.Item>)}
          </Command.List>
        </Command>
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    {required && <input tabIndex={-1} aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-px w-px opacity-0" value={value} required disabled={disabled} onChange={() => {}} onInvalid={event => { event.preventDefault(); document.getElementById(id)?.focus(); setOpen(true); }}/ >}
  </div>;
}