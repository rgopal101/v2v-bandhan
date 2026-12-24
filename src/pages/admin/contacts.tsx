import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { deleteContact, listContacts, updateContact } from "@/services/contacts";

type FormState = { full_name: string; email: string; phone: string; subject: string; message: string; msg_read: string };
const emptyForm: FormState = { full_name: "", email: "", phone: "", subject: "", message: "", msg_read: "0" };
const columns: AdminColumn[] = [
  { key: "full_name", label: "Name" }, { key: "email", label: "Email" }, { key: "phone", label: "Phone" },
  { key: "subject", label: "Subject" }, { key: "msg_read", label: "Read" }, { key: "created_at", label: "Received" },
];
const detailFields: AdminColumn[] = [...columns, { key: "message", label: "Message" }];

export default function AdminContactsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [viewing, setViewing] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const records = useQuery({ queryKey: ["admin-contacts", page, appliedSearch], queryFn: () => listContacts({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }) });
  const save = useMutation({
    mutationFn: async () => {
      if (!editing) throw new Error("No inquiry selected");
      if (!form.full_name.trim()) throw new Error("Name is required");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw new Error("Enter a valid email address");
      return updateContact(editing.id, form);
    },
    onSuccess: async () => {
      setEditing(null); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-contacts"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });
  const remove = useMutation({
    mutationFn: (id: string | number) => deleteContact(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-contacts"] }),
    onError: error => Swal.fire({ icon: "error", title: "Delete failed", text: error instanceof Error ? error.message : "Request failed" }),
  });

  function setField(field: keyof FormState, value: string) { setForm(current => ({ ...current, [field]: value })); }
  function openEdit(row: AdminRecord) {
    setForm({ full_name: String(row.full_name ?? ""), email: String(row.email ?? ""), phone: String(row.phone ?? ""), subject: String(row.subject ?? ""), message: String(row.message ?? ""), msg_read: String(row.msg_read ?? "0") });
    setEditing(row); setFormError("");
  }
  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({ icon: "warning", title: "Delete this inquiry?", showCancelButton: true, confirmButtonText: "Delete" });
    if (answer.isConfirmed) remove.mutate(row.id);
  }

  const editor = editing ? <AdminForm title="Edit Contact Inquiry" saving={save.isPending} error={formError} onCancel={() => setEditing(null)} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
    <AdminField label="Full name" required value={form.full_name} onChange={value => setField("full_name", value)}/>
    <AdminField label="Email" type="email" required value={form.email} onChange={value => setField("email", value)}/>
    <AdminField label="Phone" value={form.phone} onChange={value => setField("phone", value)}/>
    <AdminField label="Subject" value={form.subject} onChange={value => setField("subject", value)}/>
    <AdminField label="Read status" options={["0", "1"]} value={form.msg_read} onChange={value => setField("msg_read", value)}/>
    <AdminField label="Message" type="textarea" value={form.message} onChange={value => setField("message", value)}/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList title="Contact Inquiries" description="Review website enquiries and mark messages as read." columns={columns} rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""} search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }} onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }} onPageChange={setPage} onView={setViewing} onEdit={openEdit} onDelete={confirmDelete} editor={editor}/>
    {viewing && <AdminRecordView title="Contact Inquiry" record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
