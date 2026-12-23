import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { FormEvent } from "react";
import { adminResponse } from "@/lib/admin-api";
import { editableColumns, enumValues, recordPayload, sensitiveFields } from "@/lib/admin-data";
import type { AdminColumn, AdminRow } from "@/lib/admin-data";
import { Button } from "@/components/ui/button";
import { Database, Pencil, Plus, RefreshCw, Search, Trash2, ChevronLeft, ChevronRight, X } from "lucide-react";
import Swal from "sweetalert2";

type Props = { fixedTable?: string; title?: string };
type Permissions = { create: boolean; update: boolean; delete: boolean };
const noAccess: Permissions = { create: false, update: false, delete: false };
export default function AdminData({ fixedTable, title = "Database Manager" }: Props) {
  const [searchParams] = useSearchParams();
  const requestedTable = searchParams.get("table") || "";
  const [tables, setTables] = useState<string[]>([]);
  const [table, setTable] = useState(fixedTable || "");
  const [columns, setColumns] = useState<AdminColumn[]>([]);
  const [rows, setRows] = useState<AdminRow[]>([]);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [permissions, setPermissions] = useState(noAccess);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<AdminRow>({});
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const primary = columns.find(c => c.key === "PRI")?.name;
  const visible = columns.filter(c => !sensitiveFields.has(c.name));
  const editable = editableColumns(columns);
  useEffect(() => {
    if (fixedTable) { setTable(fixedTable); return; }
    let cancelled = false;
    adminResponse<string[]>("/admin/tables").then(result => {
      if (cancelled) return;
      setTables(result.data); setTable(current => result.data.includes(requestedTable) ? requestedTable : result.data.includes(current) ? current : result.data.includes("tbl_profiles") ? "tbl_profiles" : result.data[0] || "");
      setPage(1); setAppliedSearch(""); setSearch("");
      if (!result.data.length) {setLoading(false); setError("No tables are available for this account.");}
    }).catch(e => { if (!cancelled) {setError(e.message); setLoading(false);} });
    return () => { cancelled = true; };
  }, [fixedTable, revision, requestedTable]);
  useEffect(() => {
    if (!table) return;
    const version = ++generation.current;
    setLoading(true); setError(""); setRows([]); setColumns([]); setPermissions(noAccess); setCreating(false);
    Promise.all([
      adminResponse<AdminColumn[]>(`/admin/tables/${encodeURIComponent(table)}/schema`),
      adminResponse<AdminRow[]>(`/admin/tables/${encodeURIComponent(table)}?limit=25&page=${page}&search=${encodeURIComponent(appliedSearch)}`),
    ]).then(([schema, records]) => {
      if (version !== generation.current) return;
      setColumns(schema.data); setRows(records.data);
      setPagination({ total: records.pagination?.total ?? records.data.length, pages: records.pagination?.pages ?? 1 });
      setPermissions(records.permissions ?? schema.permissions ?? noAccess);
    }).catch(e => { if (version === generation.current) setError(e.message); })
      .finally(() => { if (version === generation.current) setLoading(false); });
    return () => { generation.current++; };
  }, [table, page, appliedSearch, revision]);
  function openForm(row: AdminRow | null) {
    const initial: AdminRow = {};
    editable.forEach(c => {
      if (row) initial[c.name] = row[c.name] ?? "";
      else if (c.default != null && !/current_timestamp/i.test(String(c.default))) initial[c.name] = c.default;
      else if (c.default == null) initial[c.name] = "";
    });
    setForm(initial); setEditing(row); setCreating(true);
  }
  async function save(e: FormEvent) {
    e.preventDefault(); if (!primary || saving) return;
    setSaving(true);
    try {
      const path = `/admin/tables/${encodeURIComponent(table)}` + (editing ? `/${encodeURIComponent(String(editing[primary]))}` : "");
      await adminResponse(path, { method: editing ? "PUT" : "POST", body: JSON.stringify(recordPayload(columns, form)) });
      setCreating(false); setRevision(v => v + 1);
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    } catch (e) { await Swal.fire({ icon: "error", title: "Save failed", text: e instanceof Error ? e.message : "Request failed" }); }
    finally {setSaving(false);}
  }
  async function remove(row: AdminRow) {
    if (!primary) return;
    const answer = await Swal.fire({ icon: "warning", title: "Delete this record?", text: columns.some(c=>["del","del_status"].includes(c.name)) ? "This record will be marked deleted." : "This record will be permanently deleted.", showCancelButton: true, confirmButtonText: "Delete" });
    if (!answer.isConfirmed) return;
    try { await adminResponse(`/admin/tables/${encodeURIComponent(table)}/${encodeURIComponent(String(row[primary]))}`, { method: "DELETE" }); setRevision(v=>v+1); }
    catch (e) { await Swal.fire({ icon: "error", title: "Delete failed", text: e instanceof Error ? e.message : "Request failed" }); }
  }
  return <section className="min-w-0 space-y-5">
    <header className="flex items-center gap-3"><Database className="h-7 w-7 text-primary"/><h1 className="font-display text-3xl font-bold">{title}</h1></header>
    <form onSubmit={e=>{e.preventDefault();setPage(1);setAppliedSearch(search);setRevision(v=>v+1);}} className="flex flex-wrap items-center gap-3">
      {!fixedTable && <select aria-label="Choose database table" value={table} onChange={e=>{setTable(e.target.value);setPage(1);setSearch("");setAppliedSearch("");}} className="min-w-0 max-w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{tables.map(t=><option key={t}>{t}</option>)}</select>}
      <div className="flex min-w-0 basis-full items-center gap-2 rounded-md border border-input px-3 sm:basis-40 sm:flex-1"><Search className="h-4 w-4 shrink-0 text-muted-foreground"/><input aria-label="Search records" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search records…" className="min-w-0 w-full bg-transparent py-2 text-sm outline-none"/></div>
      <Button type="submit" variant="outline"><Search/> Search</Button>
      <Button type="button" variant="outline" size="icon" title="Refresh records" aria-label="Refresh records" onClick={()=>setRevision(v=>v+1)}><RefreshCw/></Button>
      <Button type="button" disabled={loading || !primary || !permissions.create} onClick={()=>openForm(null)}><Plus/> Add record</Button>
    </form>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-destructive bg-destructive/10 p-4"><p className="text-sm">{error}</p><Button variant="outline" onClick={()=>setRevision(v=>v+1)}>Retry</Button></div>}
    {creating && <form onSubmit={save} className="border-y border-border py-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{editing ? "Edit record" : "New record"}</h2><Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={()=>setCreating(false)}><X/></Button></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{editable.map(c=>{
      const options=enumValues(c.type),isText=/text|varchar\((?:[5-9]\d\d|\d{4,})\)/i.test(c.type);
      const cls="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground";
      const required=!c.nullable && c.default==null && /^(date|datetime|timestamp|time|tinyint|smallint|mediumint|int|bigint|decimal|float|double|enum)/.test(c.type);
      return <label key={c.name} className="min-w-0 text-xs font-semibold text-muted-foreground">{c.name}{required ? " *" : ""}
        {options.length ? <select required={required} value={String(form[c.name]??"")} onChange={e=>setForm(v=>({...v,[c.name]:e.target.value}))} className={cls}><option value="">—</option>{options.map(o=><option key={o}>{o}</option>)}</select> : isText ? <textarea required={required} rows={3} value={String(form[c.name]??"")} onChange={e=>setForm(v=>({...v,[c.name]:e.target.value}))} className={cls}/> : <input required={required} type={/^date$/.test(c.type)?"date":/^datetime|timestamp/.test(c.type)?"datetime-local":/^time$/.test(c.type)?"time":/^(tinyint|smallint|mediumint|int|bigint|decimal|float|double)/.test(c.type)?"number":"text"} step={/decimal|float|double/.test(c.type)?"any":undefined} value={String(form[c.name]??"")} onChange={e=>setForm(v=>({...v,[c.name]:e.target.value}))} className={cls}/>}
      </label>;
    })}</div><div className="mt-5 flex justify-end"><Button disabled={saving}>{saving?"Saving…":"Save record"}</Button></div></form>}
    <div className="min-w-0 overflow-x-auto border-y border-border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr>{visible.map(c=><th key={c.name} className="whitespace-nowrap px-4 py-3 font-semibold">{c.name}</th>)}<th className="px-4 py-3">Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan={visible.length+1} className="p-10 text-center text-muted-foreground">Loading records…</td></tr> : rows.length ? rows.map((row,i)=><tr key={String(primary?row[primary]:i)} className="border-t border-border">{visible.map(c=><td key={c.name} title={String(row[c.name]??"")} className="max-w-64 truncate px-4 py-3">{row[c.name]==null?"—":String(row[c.name])}</td>)}<td className="whitespace-nowrap px-4 py-3"><Button variant="ghost" size="icon" title="Edit record" aria-label={`Edit record ${primary?row[primary]:i}`} disabled={!permissions.update || !primary} onClick={()=>openForm(row)}><Pencil/></Button><Button variant="ghost" size="icon" className="text-destructive" title="Delete record" aria-label={`Delete record ${primary?row[primary]:i}`} disabled={!permissions.delete || !primary} onClick={()=>remove(row)}><Trash2/></Button></td></tr>) : <tr><td colSpan={visible.length+1} className="p-10 text-center text-muted-foreground">{error?"Records unavailable.":"No records found."}</td></tr>}</tbody></table></div>
    <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"><span>{pagination.total} records · Page {page} of {pagination.pages}</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={loading || page<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={loading || page>=pagination.pages} onClick={()=>setPage(p=>p+1)}><ChevronRight/></Button></div></footer>
  </section>;
}
