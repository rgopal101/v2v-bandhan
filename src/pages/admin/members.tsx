import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listMembers, createMember, updateMember, deleteMember, memberDropdowns, memberLocations } from "@/services/members";
import type { MemberChoice } from "@/services/members";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"id_user": "", "first_name": "", "last_name": "", "date_of_birth": "", "gender": "", "profile_created_by": "", "email": "", "mobile_no": "", "marital_status": "", "mother_tongue": "", "religion": "", "caste": "", "country_living_in": "", "state_living_in": "", "city_living_in": "", "address": "", "about_profile": "", "profile_photo": "", "status": "Active", "featured": "0"};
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
  const dropdowns = useQuery({ queryKey: ["admin-member-dropdowns"], queryFn: memberDropdowns, enabled: editorOpen, staleTime: 300000, retry: false });
  const states = useQuery({ queryKey: ["admin-member-states", form.country_living_in], queryFn: () => memberLocations("state", form.country_living_in), enabled: editorOpen && !!form.country_living_in, staleTime: 300000, retry: false });
  const cities = useQuery({ queryKey: ["admin-member-cities", form.state_living_in], queryFn: () => memberLocations("city", form.state_living_in), enabled: editorOpen && !!form.state_living_in, staleTime: 300000, retry: false });
  const choices = (rows?: MemberChoice[]) => (rows ?? []).map(row => ({ value: String(row.id), label: row.name }));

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
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Personal details</div>
      <AdminField label="User ID" value={form.id_user} onChange={value => setField("id_user", value)} type="number" required/>
      <AdminField label="First name" value={form.first_name} onChange={value => setField("first_name", value)} required/>
      <AdminField label="Last name" value={form.last_name} onChange={value => setField("last_name", value)}/>
      <AdminField label="Date of birth" value={form.date_of_birth} onChange={value => setField("date_of_birth", value)} type="date"/>
      {(dropdowns.isError || states.isError || cities.isError) && <div role="alert" className="md:col-span-2 text-sm text-destructive">Could not load dropdown choices. Existing values are preserved. <button type="button" className="underline" onClick={() => { void dropdowns.refetch(); if (form.country_living_in) void states.refetch(); if (form.state_living_in) void cities.refetch(); }}>Retry choices</button></div>}
      <AdminField label="Gender" value={form.gender} onChange={value => setField("gender", value)} options={choices(dropdowns.data?.gender)} disabled={dropdowns.isFetching} placeholder={dropdowns.isFetching ? "Loading choices…" : undefined}/>
      <AdminField label="Profile created by" value={form.profile_created_by} onChange={value => setField("profile_created_by", value)} options={choices(dropdowns.data?.profile_created_by)} disabled={dropdowns.isFetching}/>
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Contact details</div>
      <AdminField label="Email" value={form.email} onChange={value => setField("email", value)} type="email"/>
      <AdminField label="Mobile number" value={form.mobile_no} onChange={value => setField("mobile_no", value)}/>
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Community & background</div>
      <AdminField label="Marital status" value={form.marital_status} onChange={value => setField("marital_status", value)} options={choices(dropdowns.data?.marital_status)} disabled={dropdowns.isFetching}/>
      <AdminField label="Mother tongue" value={form.mother_tongue} onChange={value => setField("mother_tongue", value)} options={choices(dropdowns.data?.mother_tongue)} disabled={dropdowns.isFetching}/>
      <AdminField label="Religion" value={form.religion} onChange={value => setField("religion", value)} options={choices(dropdowns.data?.religion)} disabled={dropdowns.isFetching}/>
      <AdminField label="Caste" value={form.caste} onChange={value => setField("caste", value)} options={choices(dropdowns.data?.caste)} disabled={dropdowns.isFetching}/>
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Location</div>
      <AdminField label="Country" value={form.country_living_in} onChange={value => setForm(current => ({ ...current, country_living_in: value, state_living_in: "", city_living_in: "" }))} options={choices(dropdowns.data?.countries)} disabled={dropdowns.isFetching}/>
      <AdminField label="State" value={form.state_living_in} onChange={value => setForm(current => ({ ...current, state_living_in: value, city_living_in: "" }))} options={choices(states.data)} disabled={!form.country_living_in || states.isFetching} placeholder={!form.country_living_in ? "Select country first" : states.isFetching ? "Loading states…" : undefined}/>
      <AdminField label="City" value={form.city_living_in} onChange={value => setField("city_living_in", value)} options={choices(cities.data)} disabled={!form.state_living_in || cities.isFetching} placeholder={!form.state_living_in ? "Select state first" : cities.isFetching ? "Loading cities…" : undefined}/>
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Profile information</div>
      <AdminField label="Address" value={form.address} onChange={value => setField("address", value)} type="textarea"/>
      <AdminField label="About profile" value={form.about_profile} onChange={value => setField("about_profile", value)} type="textarea"/>
      <AdminField label="Profile photo filename" value={form.profile_photo} onChange={value => setField("profile_photo", value)}/>
      <div className="col-span-full border-b border-border pb-2 pt-2 text-sm font-semibold text-primary">Account visibility</div>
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
