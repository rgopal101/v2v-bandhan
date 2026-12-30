import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listTestimonials, createTestimonial, updateTestimonial, deleteTestimonial } from "@/services/testimonials";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"title": "", "rating": "5", "location": "", "year": "", "featured_image": "", "message": ""};

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "title", label: "Title" },
  { key: "location", label: "Location" },
  { key: "rating", label: "Rating" },
  { key: "year", label: "Year" },
  { key: "message", label: "Story" },
  { key: "featured_image", label: "Featured image" },
  { key: "created_at", label: "Added on" },
];



const detailFields: AdminColumn[] = [...columns, ...[{"key": "featured_image", "label": "Featured image"}, {"key": "message", "label": "Story"}]];

export default function AdminTestimonialsPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'testimonials';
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
    queryKey: ["admin-testimonials", variant, page, appliedSearch],
    queryFn: () => listTestimonials({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) throw new Error('Title is required');
      if (!form.rating.trim()) throw new Error('Rating is required');
      if (Number(form.rating) < 1 || Number(form.rating) > 5) throw new Error('Rating must be between 1 and 5');
      if (editing) return updateTestimonial(editing.id, form);
      return createTestimonial(form);
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteTestimonial(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-testimonials"] }),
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

  const editor = editorOpen ? <AdminForm title={editing ? "Edit record" : mode === 'add' ? 'Add Testimonial' : 'Testimonial List'} saving={save.isPending} error={formError} onCancel={() => { setEditorOpen(false); setEditing(null); }} onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}>
      <AdminField label="Testimonial title" value={form.title} onChange={value => setField("title", value)} required/>
      <AdminField label="Rating" value={form.rating} onChange={value => setField("rating", value)} type="number" min={1} max={5} required/>
      <AdminField label="Location" value={form.location} onChange={value => setField("location", value)}/>
      <AdminField label="Year" value={form.year} onChange={value => setField("year", value)} type="number"/>
      <AdminField label="Featured image filename" value={form.featured_image} onChange={value => setField("featured_image", value)}/>
      <AdminField label="Story" value={form.message} onChange={value => setField("message", value)} type="textarea"/>
  </AdminForm> : undefined;

  return <>
    <AdminRecordList
      title={mode === 'add' ? 'Add Testimonial' : 'Testimonial List'} description={'Manage couple stories, ratings, locations, and publication images.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={mode === 'add' ? 'Add Testimonial' : 'Testimonial List'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
