import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listWebsitePages, createWebsitePage, updateWebsitePage, deleteWebsitePage } from "@/services/website-pages";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"page_title": "", "page_heading": "", "page_slug": "", "featured_image": "", "status": "1", "page_content": ""};

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "page_title", label: "Page title" },
  { key: "page_heading", label: "Page heading" },
  { key: "page_slug", label: "Page slug" },
  { key: "featured_image", label: "Featured image" },
  
  { key: "status", label: "Status" },
  { key: "added_on", label: "Added on" },
];

const detailFields: AdminColumn[] = [
  ...columns,{ key: "page_content", label: "Page content" },
];


export default function AdminWebsitePagesPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'pages';
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(mode === "add");
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [viewing, setViewing] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setPage(1); setSearch(""); setAppliedSearch(""); setEditing(null);
    setForm(emptyForm); setFormError(""); setEditorOpen(mode === "add");
  }, [mode]);

  const records = useQuery({
    queryKey: ["admin-website-pages", variant, page, appliedSearch],
    queryFn: () => listWebsitePages({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.page_title.trim()) throw new Error('Page title is required');
      if (!form.page_slug.trim()) throw new Error('Page slug is required');
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.page_slug)) throw new Error('Use a lowercase URL slug with hyphens only');
      if (editing) return updateWebsitePage(editing.id, form);
      return createWebsitePage(form);
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-website-pages"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteWebsitePage(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-website-pages"] }),
    onError: error => Swal.fire({ icon: "error", title: "Delete failed", text: error instanceof Error ? error.message : "Request failed" }),
  });

  function setField(field: string, value: string) { setForm(current => ({ ...current, [field]: value })); }
  function openAdd() { setEditing(null); setForm(emptyForm); setFormError(""); setEditorOpen(true); }
  function openEdit(row: AdminRecord) {
    setForm(Object.fromEntries(Object.keys(emptyForm).map(key => [key, String(row[key] ?? "")])));
    setEditing(row); setFormError(""); setEditorOpen(true);
  }
  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this record?", showCancelButton: true, confirmButtonText: "Delete" });
    if (answer.isConfirmed) remove.mutate(row.id);
  }


  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : mode === 'add' ? 'Add Website Page' : 'Pages List'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="Page title" value={form.page_title} onChange={value => setField("page_title", value)} required/>
      <AdminField label="Page heading" value={form.page_heading} onChange={value => setField("page_heading", value)}/>
      <AdminField label="Page slug" value={form.page_slug} onChange={value => setField("page_slug", value)} required/>
      <AdminField label="Featured image filename" value={form.featured_image} onChange={value => setField("featured_image", value)}/>
      <AdminField label="Status" value={form.status} onChange={value => setField("status", value)} options={["1", "0"]} required/>
      <AdminField label="Page content" value={form.page_content} onChange={value => setField("page_content", value)} type="textarea"/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={mode === 'add' ? 'Add Website Page' : 'Pages List'} description={'Write and publish dedicated website content pages.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={mode === 'add' ? 'Add Website Page' : 'Pages List'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
