import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listMenuPermissions, createMenuPermission, updateMenuPermission, deleteMenuPermission } from "@/services/menu-permissions";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"utype": "", "idpmenu": "", "idmenu": "0", "uf": "2"};
const columns: AdminColumn[] = [{"key": "utype", "label": "Position tag"}, {"key": "idpmenu", "label": "Primary menu"}, {"key": "idmenu", "label": "Secondary menu"}, {"key": "uf", "label": "Level"}];
const detailFields: AdminColumn[] = [...columns, ...[{"key": "added_by", "label": "Added by"}, {"key": "added_on", "label": "Added on"}]];

export default function AdminMenuPermissionsPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'all';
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
    queryKey: ["admin-menu-permissions", variant, page, appliedSearch],
    queryFn: () => listMenuPermissions({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.utype.trim()) throw new Error('Utype is required');
      if (!form.idpmenu.trim()) throw new Error('Idpmenu is required');
      if (!form.uf.trim()) throw new Error('Uf is required');
      if (![1, 2].includes(Number(form.uf))) throw new Error('Permission level must be 1 or 2');
      if (editing) return updateMenuPermission(editing.id, form);
      return createMenuPermission(form);
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-menu-permissions"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteMenuPermission(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-menu-permissions"] }),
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : 'Menu Permission'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="Position tag ID" value={form.utype} onChange={value => setField("utype", value)} type="number" required/>
      <AdminField label="Primary menu ID" value={form.idpmenu} onChange={value => setField("idpmenu", value)} type="number" required/>
      <AdminField label="Secondary menu ID" value={form.idmenu} onChange={value => setField("idmenu", value)} type="number"/>
      <AdminField label="Permission level" value={form.uf} onChange={value => setField("uf", value)} options={["1", "2"]} required/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={'Menu Permission'} description={'Assign primary and secondary menu access to staff position tags.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={'Menu Permission'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
