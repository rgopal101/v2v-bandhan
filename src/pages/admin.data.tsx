import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { adminRequest } from "@/lib/admin-api";
import { Database, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import Swal from "sweetalert2";

type Column = { name: string; type: string; nullable: boolean; key: string; default: unknown; extra: string };
type RowData = Record<string, unknown>;

export default function AdminData() {
  const [tables, setTables] = useState<string[]>([]);
  const [table, setTable] = useState("");
  const [columns, setColumns] = useState<Column[]>([]);
  const [rows, setRows] = useState<RowData[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<RowData | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<RowData>({});
  const primary = columns.find(c => c.key === "PRI")?.name || "id";
  const visibleColumns = useMemo(() => columns.filter(c => !["password", "pass", "pasvalue", "pass_value"].includes(c.name)), [columns]);

  async function loadTables() {
    const result = await adminRequest("/admin/tables");
    setTables(result || []);
    if (!table && result?.length) setTable(result[0]);
  }
  async function loadTable(target = table) {
    if (!target) return;
    setLoading(true);
    try {
      const [schema, data] = await Promise.all([
        adminRequest(`/admin/tables/${encodeURIComponent(target)}/schema`),
        adminRequest(`/admin/tables/${encodeURIComponent(target)}?limit=50&search=${encodeURIComponent(search)}`),
      ]);
      setColumns(schema || []); setRows(data || []);
    } catch (e) { await Swal.fire({ icon: "error", title: "Could not load table", text: e instanceof Error ? e.message : "API request failed" }); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTables().catch(e => Swal.fire({ icon: "error", title: "Database unavailable", text: e.message })); }, []);
  useEffect(() => { if (table) loadTable(table); }, [table]);

  function openCreate() {
    const initial: RowData = {};
    columns.filter(c => c.name !== primary && !c.extra?.includes("auto_increment")).forEach(c => { initial[c.name] = c.default ?? ""; });
    setForm(initial); setEditing(null); setCreating(true);
  }
  function openEdit(row: RowData) {
    const initial: RowData = {};
    columns.filter(c => c.name !== primary && !c.extra?.includes("auto_increment")).forEach(c => { initial[c.name] = row[c.name] ?? ""; });
    setForm(initial); setEditing(row); setCreating(true);
  }
  async function save(e: FormEvent) {
    e.preventDefault();
    try {
      if (editing) await adminRequest(`/admin/tables/${encodeURIComponent(table)}/${encodeURIComponent(String(editing[primary]))}`, { method: "PUT", body: JSON.stringify(form) });
      else await adminRequest(`/admin/tables/${encodeURIComponent(table)}`, { method: "POST", body: JSON.stringify(form) });
      setCreating(false); await loadTable();
      await Swal.fire({ icon: "success", title: "Saved", text: "Database record saved successfully", timer: 1200, showConfirmButton: false });
    } catch (e) { Swal.fire({ icon: "error", title: "Save failed", text: e instanceof Error ? e.message : "Request failed" }); }
  }
  async function remove(row: RowData) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this record?", text: "Records may be soft-deleted depending on the table.", showCancelButton: true, confirmButtonText: "Delete" });
    if (!answer.isConfirmed) return;
    try { await adminRequest(`/admin/tables/${encodeURIComponent(table)}/${encodeURIComponent(String(row[primary]))}`, { method: "DELETE" }); await loadTable(); }
    catch (e) { Swal.fire({ icon: "error", title: "Delete failed", text: e instanceof Error ? e.message : "Request failed" }); }
  }
  return <section className="space-y-6">
    <header><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#76001f] text-[#f6d58b]"><Database className="h-6 w-6"/></div><div><h1 className="font-display text-3xl font-bold">Database Manager</h1><p className="text-sm text-muted-foreground">Manage records from the connected V2V Bandhan database</p></div></div></header>
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
      <select aria-label="Choose database table" value={table} onChange={e=>setTable(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-3 text-sm">{tables.map(t=><option key={t} value={t}>{t}</option>)}</select>
      <div className="flex flex-1 items-center gap-2 rounded-xl border border-input px-3"><Search className="h-4 w-4 text-muted-foreground"/><input value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key === "Enter" && loadTable()} placeholder="Search records…" className="min-w-0 flex-1 bg-transparent py-3 text-sm outline-none"/></div>
      <button onClick={()=>loadTable()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold"><RefreshCw className="h-4 w-4"/> Refresh</button>
      <button onClick={openCreate} disabled={!columns.length} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#76001f] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"><Plus className="h-4 w-4"/> Add record</button>
    </div>
    {creating && <form onSubmit={save} className="rounded-2xl border border-[#d9b66d] bg-card p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{editing ? "Edit record" : "New record"}</h2><button type="button" onClick={()=>setCreating(false)} className="text-sm text-muted-foreground">Close</button></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleColumns.filter(c=>c.name!==primary && !c.extra?.includes("auto_increment")).map(c=><label key={c.name} className="block text-xs font-semibold text-muted-foreground">{c.name}<input value={String(form[c.name] ?? "")} onChange={e=>setForm(v=>({...v,[c.name]:e.target.value}))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm font-normal text-foreground" /></label>)}</div><div className="mt-5 flex justify-end"><button className="rounded-xl bg-[#76001f] px-5 py-2.5 text-sm font-semibold text-white">Save record</button></div></form>}
    <div className="overflow-hidden rounded-2xl border border-border bg-card"><div className="border-b border-border px-5 py-4"><h2 className="font-semibold">{table || "Database tables"}</h2><p className="text-xs text-muted-foreground">Showing up to 50 records. Sensitive password fields are not displayed.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-muted/70"><tr>{visibleColumns.map(c=><th key={c.name} className="px-4 py-3 font-semibold">{c.name}</th>)}<th className="px-4 py-3">Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan={visibleColumns.length+1} className="px-4 py-10 text-center text-muted-foreground">Loading records…</td></tr> : rows.length ? rows.map((row,i)=><tr key={String(row[primary] ?? i)} className="border-t border-border"><>{visibleColumns.map(c=><td key={c.name} className="max-w-[260px] truncate px-4 py-3">{row[c.name] == null ? "—" : String(row[c.name])}</td>)}</><td className="whitespace-nowrap px-4 py-3"><button title="Edit" onClick={()=>openEdit(row)} className="mr-2 rounded-lg p-2 hover:bg-accent"><Pencil className="h-4 w-4"/></button><button title="Delete" onClick={()=>remove(row)} className="rounded-lg p-2 text-red-700 hover:bg-red-50"><Trash2 className="h-4 w-4"/></button></td></tr>) : <tr><td colSpan={visibleColumns.length+1} className="px-4 py-10 text-center text-muted-foreground">No records found.</td></tr>}</tbody></table></div></div>
  </section>;
}
