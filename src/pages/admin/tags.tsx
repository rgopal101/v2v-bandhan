import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listTags, createTag, updateTag, deleteTag } from "@/services/tags";

type Mode = "list" | "tag-type" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"name": "", "idtp": "", "idc": "0", "ord": "0"};
const columns: AdminColumn[] = [{"key": "name", "label": "Tag name"}, {"key": "idtp", "label": "Type ID"}, {"key": "idc", "label": "Category ID"}, {"key": "ord", "label": "Order"}];
const detailFields: AdminColumn[] = [...columns, ...[{"key": "added_by", "label": "Added by"}, {"key": "added_on", "label": "Added on"}]];

export default function AdminTagsPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = mode === 'tag-type' ? 'tag-type' : 'tags';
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
    queryKey: ["admin-tags", variant, page, appliedSearch],
    queryFn: () => listTags({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE, type: variant }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error('Name is required');
      if (variant !== 'tag-type' && !form.idtp) throw new Error('Tag type ID is required');
      if (editing) return updateTag(editing.id, { ...form, type: variant }, { type: variant });
      return createTag(form, { type: variant });
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-tags"] });
      await queryClient.invalidateQueries({queryKey:["admin-member-options"]});
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteTag(id, { type: variant }),
    onSuccess: async () => {await queryClient.invalidateQueries({ queryKey: ["admin-tags"] });await queryClient.invalidateQueries({queryKey:["admin-member-options"]});},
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : variant === 'tag-type' ? 'Tag Type' : 'Manage Tags'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="Tag name" value={form.name} onChange={value => setField("name", value)} required/>
      {variant !== "tag-type" && <AdminField label="Tag type ID" type="number" required value={form.idtp} onChange={value => setField("idtp", value)}/>}
      <AdminField label="Category ID" value={form.idc} onChange={value => setField("idc", value)} type="number"/>
      <AdminField label="Display order" value={form.ord} onChange={value => setField("ord", value)} type="number" required/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={variant === 'tag-type' ? 'Tag Type' : 'Manage Tags'} description={'Manage position tags and categorized member tags.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={variant === 'tag-type' ? 'Tag Type' : 'Manage Tags'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
