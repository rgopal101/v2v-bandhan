import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listMembers, createMember, updateMember, deleteMember } from "@/services/members";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"id_user": "", "first_name": "", "last_name": "", "date_of_birth": "", "gender": "", "profile_created_by": "Self", "email": "", "mobile_no": "", "marital_status": "", "mother_tongue": "", "religion": "", "caste": "", "country_living_in": "", "state_living_in": "", "city_living_in": "", "address": "", "about_profile": "", "profile_photo": "", "status": "Active", "featured": "0"};
const columns: AdminColumn[] = [{"key": "first_name", "label": "First name"}, {"key": "last_name", "label": "Last name"}, {"key": "email", "label": "Email"}, {"key": "mobile_no", "label": "Mobile"}, {"key": "status", "label": "Status"}, {"key": "featured", "label": "Featured"}];
const detailFields: AdminColumn[] = [...columns, ...[{"key": "date_of_birth", "label": "Date of birth"}, {"key": "gender", "label": "Gender"}, {"key": "profile_created_by", "label": "Created by"}, {"key": "address", "label": "Address"}, {"key": "about_profile", "label": "About"}]];

export default function AdminMembersPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'members';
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
    queryKey: ["admin-members", variant, page, appliedSearch],
    queryFn: () => listMembers({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.id_user.trim()) throw new Error('Id user is required');
      if (!form.first_name.trim()) throw new Error('First name is required');
      if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) throw new Error('Enter a valid email address');
      if (editing) return updateMember(editing.id, form);
      return createMember(form);
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-members"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteMember(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-members"] }),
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : mode === 'add' ? 'Add Member' : 'Members List'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="User ID" value={form.id_user} onChange={value => setField("id_user", value)} type="number" required/>
      <AdminField label="First name" value={form.first_name} onChange={value => setField("first_name", value)} required/>
      <AdminField label="Last name" value={form.last_name} onChange={value => setField("last_name", value)}/>
      <AdminField label="Date of birth" value={form.date_of_birth} onChange={value => setField("date_of_birth", value)} type="date"/>
      <AdminField label="Gender" value={form.gender} onChange={value => setField("gender", value)} options={["Male", "Female", "Other"]}/>
      <AdminField label="Profile created by" value={form.profile_created_by} onChange={value => setField("profile_created_by", value)}/>
      <AdminField label="Email" value={form.email} onChange={value => setField("email", value)} type="email"/>
      <AdminField label="Mobile number" value={form.mobile_no} onChange={value => setField("mobile_no", value)}/>
      <AdminField label="Marital status ID" value={form.marital_status} onChange={value => setField("marital_status", value)} type="number"/>
      <AdminField label="Mother tongue ID" value={form.mother_tongue} onChange={value => setField("mother_tongue", value)} type="number"/>
      <AdminField label="Religion ID" value={form.religion} onChange={value => setField("religion", value)} type="number"/>
      <AdminField label="Caste ID" value={form.caste} onChange={value => setField("caste", value)} type="number"/>
      <AdminField label="Country ID" value={form.country_living_in} onChange={value => setField("country_living_in", value)} type="number"/>
      <AdminField label="State ID" value={form.state_living_in} onChange={value => setField("state_living_in", value)} type="number"/>
      <AdminField label="City" value={form.city_living_in} onChange={value => setField("city_living_in", value)}/>
      <AdminField label="Address" value={form.address} onChange={value => setField("address", value)} type="textarea"/>
      <AdminField label="About profile" value={form.about_profile} onChange={value => setField("about_profile", value)} type="textarea"/>
      <AdminField label="Profile photo filename" value={form.profile_photo} onChange={value => setField("profile_photo", value)}/>
      <AdminField label="Status" value={form.status} onChange={value => setField("status", value)} options={["Active", "Inactive", "Blocked"]}/>
      <AdminField label="Featured" value={form.featured} onChange={value => setField("featured", value)} options={["0", "1"]}/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={mode === 'add' ? 'Add Member' : 'Members List'} description={'Manage member identity, contact, location, and profile visibility.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={mode === 'add' ? 'Add Member' : 'Members List'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
