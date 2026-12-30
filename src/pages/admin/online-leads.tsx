import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listOnlineLeads, updateOnlineLead, deleteOnlineLead } from "@/services/online-leads";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"first_name": "", "last_name": "", "mobile": "", "email": "", "dob": "", "gender": "", "profile_created_by": "", "profile_id": "", "status": "Pending"};

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  {
    key: "full_name",
    label: "Full Name",
    render: (row) =>
      `${row.first_name ?? ""} ${row.last_name ?? ""}`.trim() || "—",
  },
  { key: "email", label: "E-mail" },
  { key: "mobile", label: "Phone Number" },
  { key: "subject", label: "Subject" },
  { key: "message", label: "Message" },
  { key: "status", label: "Status" },
  { key: "created_at", label: "Created At" },
];
const detailFields: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "profile_created_by", label: "Profile Created By" },
  { key: "gender", label: "Gender" },
  { key: "first_name", label: "First Name" },
  { key: "last_name", label: "Last Name" },
  { key: "dob", label: "Date of Birth" },
  { key: "religion_id", label: "Religion ID" },
  { key: "community_id", label: "Community ID" },
  { key: "mother_tongue_id", label: "Mother Tongue ID" },
  { key: "country_id", label: "Country ID" },
  { key: "mobile", label: "Mobile" },
  { key: "email", label: "Email" },
  { key: "profile_id", label: "Profile ID" },
  { key: "status", label: "Status" },
  { key: "created_at", label: "Created At" },
  { key: "updated_at", label: "Updated At" },
  { key: "last_login", label: "Last Login" },
  { key: "user_id", label: "User ID" },
  { key: "subject", label: "Subject" },
  { key: "message", label: "Message" },
];
export default function AdminOnlineLeadsPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'online';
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
    queryKey: ["admin-online-leads", variant, page, appliedSearch],
    queryFn: () => listOnlineLeads({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.first_name.trim()) throw new Error('First name is required');
      if (!form.last_name.trim()) throw new Error('Last name is required');
      if (!form.mobile.trim()) throw new Error('Mobile is required');
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw new Error('Enter a valid email address');
      if (editing) return updateOnlineLead(editing.id, form);
      throw new Error("Adding is not available for this module");
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-online-leads"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteOnlineLead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-online-leads"] }),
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : 'Online Leads List'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="First name" value={form.first_name} onChange={value => setField("first_name", value)} required/>
      <AdminField label="Last name" value={form.last_name} onChange={value => setField("last_name", value)} required/>
      <AdminField label="Mobile" value={form.mobile} onChange={value => setField("mobile", value)} required/>
      <AdminField label="Email" value={form.email} onChange={value => setField("email", value)} type="email"/>
      <AdminField label="Date of birth" value={form.dob} onChange={value => setField("dob", value)} type="date"/>
      <AdminField label="Gender ID" value={form.gender} onChange={value => setField("gender", value)} type="number"/>
      <AdminField label="Profile created by" value={form.profile_created_by} onChange={value => setField("profile_created_by", value)}/>
      <AdminField label="Profile ID" value={form.profile_id} onChange={value => setField("profile_id", value)}/>
      <AdminField label="Registration status" value={form.status} onChange={value => setField("status", value)} options={["Pending", "Completed"]} required/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={'Online Leads List'} description={'Review pending website registrations and complete their follow-up.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      
      editor={editor}
    />
    {viewing && <AdminRecordView title={'Online Leads List'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}


