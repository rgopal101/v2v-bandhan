import type { FormEvent, ReactNode } from "react";
import { ChevronLeft, ChevronRight, Eye, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/page-header";
import { AdminLoader } from "@/components/admin/admin-loader";

export type AdminRecord = Record<string, unknown> & { id: string | number };
export type AdminColumn = { key: string; label: string; render?: (row: AdminRecord) => ReactNode };
export type AdminPagination = { page: number; limit: number; total: number; pages: number };
export const DEFAULT_ADMIN_PAGE_SIZE = 10;

type Props = {
  title: string;
  description?: string;
  rows: AdminRecord[];
  columns: AdminColumn[];
  loading: boolean;
  error?: string;
  search: string;
  onSearchChange: (value: string) => void;
  onSearch: (event: FormEvent) => void;
  onRefresh: () => void;
  pagination: AdminPagination;
  onPageChange: (page: number) => void;
  onView: (row: AdminRecord) => void;
  onEdit?: (row: AdminRecord) => void;
  onDelete?: (row: AdminRecord) => void;
  onAdd?: () => void;
  addLabel?: string;
  editor?: ReactNode;
};

export function AdminRecordList({ title, description, rows, columns, loading, error, search, onSearchChange, onSearch, onRefresh, pagination, onPageChange, onView, onEdit, onDelete, onAdd, addLabel = "Add record", editor }: Props) {
  if (editor) return <section className="min-w-0">{editor}</section>;
  const pages = Math.max(1, pagination.pages);
  const firstPage = Math.max(1, Math.min(pagination.page - 2, pages - 4));
  const pageNumbers = Array.from({ length: Math.min(5, pages) }, (_, index) => firstPage + index);
  const firstEntry = rows.length ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const lastEntry = rows.length ? Math.min(pagination.total, firstEntry + rows.length - 1) : 0;
  return <section className="min-w-0 space-y-5">
    <PageHeader title={title} description={description} actions={onAdd ? <Button type="button" onClick={onAdd}><Plus/>{addLabel}</Button> : undefined}/>
    <div className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-sm md:p-5">
    <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3">
      <div className="flex min-w-0 basis-full items-center gap-2 rounded-md border border-input px-3 sm:basis-40 sm:flex-1">
        <Search className="h-4 w-4 shrink-0 text-muted-foreground"/>
        <input aria-label="Search records" value={search} onChange={event => onSearchChange(event.target.value)} placeholder="Search records…" className="min-w-0 w-full bg-transparent py-2 text-sm outline-none"/>
      </div>
      <Button type="submit" variant="outline"><Search/>Search</Button>
      <Button type="button" variant="outline" size="icon" title="Refresh records" aria-label="Refresh records" onClick={onRefresh}><RefreshCw/></Button>
    </form>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-destructive bg-destructive/10 p-4"><p className="text-sm">{error}</p><Button variant="outline" onClick={onRefresh}>Retry</Button></div>}
    <p className="text-sm text-muted-foreground">{pagination.limit} entries per page</p>
    <div className="relative min-w-0 overflow-x-auto rounded-md border border-border bg-card">
      {loading && <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-4"><AdminLoader label="Loading records…"/></div>}
      <table aria-label={title} aria-busy={loading} className="bootstrap-table w-full text-left text-sm">
        <thead><tr>{columns.map(column => <th scope="col" key={column.key} className="whitespace-nowrap px-4 py-3 font-semibold">{column.label}</th>)}<th scope="col" className="px-4 py-3">Actions</th></tr></thead>
        <tbody>{loading ? Array.from({ length: pagination.limit }, (_, index) => <tr key={index} aria-hidden="true" className="h-[43px]">{Array.from({ length: columns.length + 1 }, (_, cell) => <td key={cell}><div className="h-3 w-2/3 rounded bg-muted"/></td>)}</tr>) : rows.length ? rows.map(row => <tr key={String(row.id)} className="border-t border-border">
          {columns.map(column => <td key={column.key} title={String(row[column.key] ?? "")} className="max-w-64 truncate px-4 py-3">{column.render ? column.render(row) : row[column.key] == null || row[column.key] === "" ? "—" : String(row[column.key])}</td>)}
          <td className="whitespace-nowrap px-4 py-3">
            <Button variant="ghost" size="icon" title="View record" aria-label={`View record ${row.id}`} onClick={() => onView(row)}><Eye/></Button>
            {onEdit && <Button variant="ghost" size="icon" title="Edit record" aria-label={`Edit record ${row.id}`} onClick={() => onEdit(row)}><Pencil/></Button>}
            {onDelete && <Button variant="ghost" size="icon" className="text-destructive" title="Delete record" aria-label={`Delete record ${row.id}`} onClick={() => onDelete(row)}><Trash2/></Button>}
          </td>
        </tr>) : <tr><td colSpan={columns.length + 1} className="p-10 text-center text-muted-foreground">{error ? "Records unavailable." : "No records found."}</td></tr>}</tbody>
      </table>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span role="status">{loading ? "Loading records…" : `Showing ${firstEntry} to ${lastEntry} of ${pagination.total} entries`}</span>
      <nav aria-label="Table pagination" className="bootstrap-pagination flex flex-wrap">
        <Button type="button" variant="outline" size="icon" aria-label="Previous page" disabled={loading || pagination.page <= 1} onClick={() => onPageChange(pagination.page - 1)}><ChevronLeft/></Button>
        {pageNumbers.map(number => <Button key={number} type="button" variant={number === pagination.page ? "default" : "outline"} size="icon" aria-label={`Page ${number}`} aria-current={number === pagination.page ? "page" : undefined} disabled={loading} onClick={() => onPageChange(number)}>{number}</Button>)}
        <Button type="button" variant="outline" size="icon" aria-label="Next page" disabled={loading || pagination.page >= pages} onClick={() => onPageChange(pagination.page + 1)}><ChevronRight/></Button>
      </nav>
    </footer>
    </div>
  </section>;
}
