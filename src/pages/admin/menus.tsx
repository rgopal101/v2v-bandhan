import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listMenus, createMenu, updateMenu, deleteMenu } from "@/services/menus";

type Mode = "primary" | "secondary" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"name": "", "link": "", "idmenu": "0", "ord": "0", "icon": ""};
const columns: AdminColumn[] = [{"key": "name", "label": "Menu name"}, {"key": "link", "label": "Link"}, {"key": "idmenu", "label": "Parent ID"}, {"key": "ord", "label": "Order"}, {"key": "icon", "label": "Icon"}];
const detailFields: AdminColumn[] = [...columns, ...[]];

export default function AdminMenusPage({ mode = "primary" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = mode === 'secondary' ? 'secondary' : 'primary';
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
    queryKey: ["admin-menus", variant, page, appliedSearch],
    queryFn: () => listMenus({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE, type: variant }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error('Name is required');
      if (!form.link.trim()) throw new Error('Link is required');
      if (variant === 'secondary' && Number(form.idmenu) <= 0) throw new Error('Select a valid parent menu ID');
      if (editing) return updateMenu(editing.id, { ...form, type: variant }, { type: variant });
      return createMenu(form, { type: variant });
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-menus"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteMenu(id, { type: variant }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menus"] }),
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : variant === 'primary' ? 'Primary Menu' : 'Secondary Menu'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="Menu name" value={form.name} onChange={value => setField("name", value)} required/>
      <AdminField label="Legacy page link" value={form.link} onChange={value => setField("link", value)} required/>
      {variant === "secondary" && <AdminField label="Parent menu ID" type="number" required value={form.idmenu} onChange={value => setField("idmenu", value)}/>}
      <AdminField label="Display order" value={form.ord} onChange={value => setField("ord", value)} type="number" required/>
      <AdminField label="Icon name" value={form.icon} onChange={value => setField("icon", value)}/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={variant === 'primary' ? 'Primary Menu' : 'Secondary Menu'} description={'Manage database-driven navigation labels, links, and display order.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={variant === 'primary' ? 'Primary Menu' : 'Secondary Menu'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
