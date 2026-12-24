import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { FormEvent } from "react";
import { adminResponse } from "@/lib/admin-api";
import { editableColumns, enumValues, recordPayload, sensitiveFields } from "@/lib/admin-data";
import type { AdminColumn, AdminRow } from "@/lib/admin-data";
import { fieldLabel, getAdminPage } from "@/lib/admin-pages";
import { Button } from "@/components/ui/button";
import { Database, Pencil, Plus, RefreshCw, Search, Trash2, ChevronLeft, ChevronRight, X } from "lucide-react";
import Swal from "sweetalert2";

type Props = { fixedTable?: string; title?: string };
type Permissions = { create: boolean; update: boolean; delete: boolean };
const noAccess: Permissions = { create: false, update: false, delete: false };

function initialForm(columns: AdminColumn[], row: AdminRow | null, defaults: Record<string, string | number> = {}) {
  const initial: AdminRow = {};
  editableColumns(columns).forEach(column => {
    if (row) initial[column.name] = row[column.name] ?? "";
    else if (column.default != null && !/current_timestamp/i.test(String(column.default))) initial[column.name] = column.default;
    else initial[column.name] = "";
  });
  return row ? initial : { ...initial, ...defaults };
}

export default function AdminData({ fixedTable, title = "Database Manager" }: Props) {
  const [searchParams] = useSearchParams();
  const requestedTable = fixedTable || searchParams.get("table") || "";
  const requestedView = fixedTable ? "" : searchParams.get("view") || "";
  const definition = fixedTable ? null : getAdminPage(requestedTable, requestedView);
  const viewParameter = definition ? `view=${encodeURIComponent(definition.view)}` : "";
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
  const autoForm = useRef("");
  const primary = columns.find(column => column.key === "PRI")?.name;
  const visible = columns.filter(column => !sensitiveFields.has(column.name));
  const hiddenFields = new Set(definition?.hiddenFields || []);
  const editable = editableColumns(columns).filter(column => !hiddenFields.has(column.name));
  const pageTitle = definition?.title || title;
  const showActions = !definition?.readOnly;

  useEffect(() => {
    if (fixedTable) { setTable(fixedTable); return; }
    let cancelled = false;
    adminResponse<string[]>("/admin/tables").then(result => {
      if (cancelled) return;
      setTables(result.data);
      setTable(current => result.data.includes(requestedTable) ? requestedTable : result.data.includes(current) ? current : result.data.includes("tbl_profiles") ? "tbl_profiles" : result.data[0] || "");
      setPage(1); setAppliedSearch(""); setSearch("");
      if (!result.data.length) { setLoading(false); setError("No tables are available for this account."); }
    }).catch(error => { if (!cancelled) { setError(error.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, [fixedTable, revision, requestedTable, requestedView]);

  useEffect(() => {
    autoForm.current = "";
  }, [requestedTable, requestedView]);

  useEffect(() => {
    if (!table) return;
    const version = ++generation.current;
    const formKey = `${table}:${requestedView}`;
    setLoading(true); setError(""); setRows([]); setColumns([]); setPermissions(noAccess); setCreating(false);
    const schemaQuery = viewParameter ? `?${viewParameter}` : "";
    const recordsQuery = viewParameter ? `&${viewParameter}` : "";
    Promise.all([
      adminResponse<AdminColumn[]>(`/admin/tables/${encodeURIComponent(table)}/schema${schemaQuery}`),
      adminResponse<AdminRow[]>(`/admin/tables/${encodeURIComponent(table)}?limit=25&page=${page}&search=${encodeURIComponent(appliedSearch)}${recordsQuery}`),
    ]).then(([schema, records]) => {
      if (version !== generation.current) return;
      setColumns(schema.data); setRows(records.data);
      setPagination({ total: records.pagination?.total ?? records.data.length, pages: records.pagination?.pages ?? 1 });
      setPermissions(definition?.readOnly ? noAccess : records.permissions ?? schema.permissions ?? noAccess);
      if (definition?.mode === "form" && autoForm.current !== formKey && schema.data.some(column => column.key === "PRI")) {
        autoForm.current = formKey;
        setForm(initialForm(schema.data, null, definition.defaults));
        setEditing(null); setCreating(true);
      }
    }).catch(error => { if (version === generation.current) setError(error.message); })
      .finally(() => { if (version === generation.current) setLoading(false); });
    return () => { generation.current++; };
  }, [table, page, appliedSearch, revision, requestedView]);

  function openForm(row: AdminRow | null) {
    setForm(initialForm(columns, row, definition?.defaults));
    setEditing(row); setCreating(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault(); if (!primary || saving) return;
    setSaving(true);
    try {
      const path = `/admin/tables/${encodeURIComponent(table)}` + (editing ? `/${encodeURIComponent(String(editing[primary]))}` : "") + (viewParameter ? `?${viewParameter}` : "");
      const payload = recordPayload(columns, form);
      if (table === "tbl_user" && !editing) payload.new_password = String(form.new_password || "");
      await adminResponse(path, { method: editing ? "PUT" : "POST", body: JSON.stringify(payload) });
      setCreating(false); setRevision(value => value + 1);
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Save failed", text: error instanceof Error ? error.message : "Request failed" });
    } finally { setSaving(false); }
  }

  async function remove(row: AdminRow) {
    if (!primary) return;
    const answer = await Swal.fire({ icon: "warning", title: "Delete this record?", text: columns.some(column => ["del", "del_status"].includes(column.name)) ? "This record will be marked deleted." : "This record will be permanently deleted.", showCancelButton: true, confirmButtonText: "Delete" });
    if (!answer.isConfirmed) return;
    try {
      await adminResponse(`/admin/tables/${encodeURIComponent(table)}/${encodeURIComponent(String(row[primary]))}${viewParameter ? `?${viewParameter}` : ""}`, { method: "DELETE" });
      setRevision(value => value + 1);
    } catch (error) {
      await Swal.fire({ icon: "error", title: "Delete failed", text: error instanceof Error ? error.message : "Request failed" });
    }
  }

  return <section className="min-w-0 space-y-5">
    <header className="flex items-center gap-3"><Database className="h-7 w-7 text-primary"/><h1 className="font-display text-3xl font-bold">{pageTitle}</h1></header>
    <form onSubmit={event => { event.preventDefault(); setPage(1); setAppliedSearch(search); setRevision(value => value + 1); }} className="flex flex-wrap items-center gap-3">
      {!fixedTable && !definition && <select aria-label="Choose database table" value={table} onChange={event => { setTable(event.target.value); setPage(1); setSearch(""); setAppliedSearch(""); }} className="min-w-0 max-w-full rounded-md border border-input bg-background px-3 py-2 text-sm">{tables.map(tableName => <option key={tableName}>{tableName}</option>)}</select>}
      <div className="flex min-w-0 basis-full items-center gap-2 rounded-md border border-input px-3 sm:basis-40 sm:flex-1"><Search className="h-4 w-4 shrink-0 text-muted-foreground"/><input aria-label="Search records" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search records…" className="min-w-0 w-full bg-transparent py-2 text-sm outline-none"/></div>
      <Button type="submit" variant="outline"><Search/> Search</Button>
      <Button type="button" variant="outline" size="icon" title="Refresh records" aria-label="Refresh records" onClick={() => setRevision(value => value + 1)}><RefreshCw/></Button>
      {showActions && <Button type="button" disabled={loading || !primary || !permissions.create} onClick={() => openForm(null)}><Plus/>{definition?.mode === "form" ? "New record" : definition?.addLabel || "Add record"}</Button>}
    </form>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-destructive bg-destructive/10 p-4"><p className="text-sm">{error}</p><Button variant="outline" onClick={() => setRevision(value => value + 1)}>Retry</Button></div>}
    {creating && <form onSubmit={save} className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-bold">{editing ? "Edit record" : definition?.mode === "form" ? definition.title : "New record"}</h2><Button type="button" variant="ghost" size="icon" aria-label="Close editor" onClick={() => setCreating(false)}><X/></Button></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{editable.map(column => {
        const options = enumValues(column.type), isText = /text|varchar\((?:[5-9]\d\d|\d{4,})\)/i.test(column.type);
        const className = "mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground";
        const required = !column.nullable && column.default == null && /^(date|datetime|timestamp|time|tinyint|smallint|mediumint|int|bigint|decimal|float|double|enum)/.test(column.type);
        return <label key={column.name} className="min-w-0 text-xs font-semibold text-muted-foreground">{fieldLabel(column.name)}{required ? " *" : ""}
          {options.length ? <select required={required} value={String(form[column.name] ?? "")} onChange={event => setForm(value => ({ ...value, [column.name]: event.target.value }))} className={className}><option value="">—</option>{options.map(option => <option key={option}>{option}</option>)}</select> : isText ? <textarea required={required} rows={3} value={String(form[column.name] ?? "")} onChange={event => setForm(value => ({ ...value, [column.name]: event.target.value }))} className={className}/> : <input required={required} type={/^date$/.test(column.type) ? "date" : /^datetime|timestamp/.test(column.type) ? "datetime-local" : /^time$/.test(column.type) ? "time" : /^(tinyint|smallint|mediumint|int|bigint|decimal|float|double)/.test(column.type) ? "number" : "text"} step={/decimal|float|double/.test(column.type) ? "any" : undefined} value={String(form[column.name] ?? "")} onChange={event => setForm(value => ({ ...value, [column.name]: event.target.value }))} className={className}/>}
        </label>;
      })}{table === "tbl_user" && !editing && <label className="min-w-0 text-xs font-semibold text-muted-foreground">Login password *<input required minLength={8} autoComplete="new-password" type="password" value={String(form.new_password ?? "")} onChange={event => setForm(value => ({ ...value, new_password: event.target.value }))} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"/></label>}</div>
      <div className="mt-5 flex justify-end"><Button disabled={saving}>{saving ? "Saving…" : "Save record"}</Button></div>
    </form>}
    <div className="min-w-0 overflow-x-auto border-y border-border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr>{visible.map(column => <th key={column.name} className="whitespace-nowrap px-4 py-3 font-semibold">{fieldLabel(column.name)}</th>)}{showActions && <th className="px-4 py-3">Actions</th>}</tr></thead><tbody>{loading ? <tr><td colSpan={visible.length + (showActions ? 1 : 0)} className="p-10 text-center text-muted-foreground">Loading records…</td></tr> : rows.length ? rows.map((row, index) => <tr key={String(primary ? row[primary] : index)} className="border-t border-border">{visible.map(column => <td key={column.name} title={String(row[column.name] ?? "")} className="max-w-64 truncate px-4 py-3">{row[column.name] == null ? "—" : String(row[column.name])}</td>)}{showActions && <td className="whitespace-nowrap px-4 py-3"><Button variant="ghost" size="icon" title="Edit record" aria-label={`Edit record ${primary ? row[primary] : index}`} disabled={!permissions.update || !primary} onClick={() => openForm(row)}><Pencil/></Button><Button variant="ghost" size="icon" className="text-destructive" title="Delete record" aria-label={`Delete record ${primary ? row[primary] : index}`} disabled={!permissions.delete || !primary} onClick={() => remove(row)}><Trash2/></Button></td>}</tr>) : <tr><td colSpan={visible.length + (showActions ? 1 : 0)} className="p-10 text-center text-muted-foreground">{error ? "Records unavailable." : "No records found."}</td></tr>}</tbody></table></div>
    <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground"><span>{pagination.total} records · Page {page} of {pagination.pages}</span><div className="flex gap-2"><Button variant="outline" size="icon" aria-label="Previous page" disabled={loading || page <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft/></Button><Button variant="outline" size="icon" aria-label="Next page" disabled={loading || page >= pagination.pages} onClick={() => setPage(value => value + 1)}><ChevronRight/></Button></div></footer>
  </section>;
}
