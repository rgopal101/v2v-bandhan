
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listCountries, createCountry, updateCountry, deleteCountry } from "@/services/countries";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {
  "name": "",
  "iso3": "",
  "numeric_code": "",
  "iso2": "",
  "phonecode": "",
  "capital": "",
  "currency": "",
  "currency_name": "",
  "currency_symbol": "",
  "region": "",
  "subregion": "",
  "nationality": "",
  "timezones": "",
  "latitude": "",
  "longitude": "",
  "emoji": "",
  "country_status": "Active",
  "del": "0"
};

const columns: AdminColumn[] = [
  { "key": "id", "label": "ID" },
  { "key": "name", "label": "Country" },
  { "key": "iso3", "label": "ISO3" },
  { "key": "numeric_code", "label": "Numeric code" },
  { "key": "iso2", "label": "ISO2" },
  { "key": "phonecode", "label": "Phone code" },
  { "key": "capital", "label": "Capital" },
  { "key": "currency", "label": "Currency" },
  { "key": "currency_name", "label": "Currency name" },
  { "key": "currency_symbol", "label": "Currency symbol" },
  { "key": "region", "label": "Region" },
  { "key": "subregion", "label": "Subregion" },
  { "key": "nationality", "label": "Nationality" },
  { "key": "timezones", "label": "Timezones" },
];

const detailFields: AdminColumn[] = [
  ...columns,
  { "key": "latitude", "label": "Latitude" },
  { "key": "longitude", "label": "Longitude" },
  { "key": "emoji", "label": "Emoji" },
  { "key": "country_status", "label": "Status" },
  { "key": "del", "label": "Deleted" },
];

export default function AdminCountriesPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = 'countries';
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
    queryKey: ["admin-countries", variant, page, appliedSearch],
    queryFn: () => listCountries({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error('Name is required');
      if (form.iso2 && form.iso2.length !== 2) throw new Error('ISO2 code must contain 2 characters');
      if (editing) return updateCountry(editing.id, form);
      return createCountry(form);
    },
    onSuccess: async () => {
      setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
      await queryClient.invalidateQueries({ queryKey: ["admin-countries"] });
      await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
    },
    onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteCountry(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-countries"] }),
    onError: error => Swal.fire({ icon: "error", title: "Delete failed", text: error instanceof Error ? error.message : "Request failed" }),
  });

  function setField(field: string, value: string) {
    setForm(current => ({ ...current, [field]: value }));
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(row: AdminRecord) {
    setForm(Object.fromEntries(Object.keys(emptyForm).map(key => [key, String(row[key] ?? "")])));
    setEditing(row);
    setFormError("");
    setEditorOpen(true);
  }

  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({
      icon: "warning",
      title: "Delete this record?",
      showCancelButton: true,
      confirmButtonText: "Delete"
    });
    if (answer.isConfirmed) remove.mutate(row.id);
  }

  const editor = editorOpen ? (
    <AdminForm
      title={editing ? "Edit record" : 'Manage Country'}
      saving={save.isPending}
      error={formError}
      onCancel={() => { setEditorOpen(false); setEditing(null); }}
      onSubmit={(event: FormEvent) => { event.preventDefault(); save.mutate(); }}
    >
      <AdminField label="Country name" value={form.name} onChange={value => setField("name", value)} required />
      <AdminField label="ISO3 code" value={form.iso3} onChange={value => setField("iso3", value)} />
      <AdminField label="Numeric code" value={form.numeric_code} onChange={value => setField("numeric_code", value)} />
      <AdminField label="ISO2 code" value={form.iso2} onChange={value => setField("iso2", value)} />
      <AdminField label="Phone code" value={form.phonecode} onChange={value => setField("phonecode", value)} />
      <AdminField label="Capital" value={form.capital} onChange={value => setField("capital", value)} />
      <AdminField label="Currency" value={form.currency} onChange={value => setField("currency", value)} />
      <AdminField label="Currency name" value={form.currency_name} onChange={value => setField("currency_name", value)} />
      <AdminField label="Currency symbol" value={form.currency_symbol} onChange={value => setField("currency_symbol", value)} />
      <AdminField label="Region" value={form.region} onChange={value => setField("region", value)} />
      <AdminField label="Subregion" value={form.subregion} onChange={value => setField("subregion", value)} />
      <AdminField label="Nationality" value={form.nationality} onChange={value => setField("nationality", value)} />
      <AdminField label="Timezones" value={form.timezones} onChange={value => setField("timezones", value)} />
      <AdminField label="Latitude" value={form.latitude} onChange={value => setField("latitude", value)} type="number" step="any" />
      <AdminField label="Longitude" value={form.longitude} onChange={value => setField("longitude", value)} type="number" step="any" />
      <AdminField label="Emoji" value={form.emoji} onChange={value => setField("emoji", value)} />
      <AdminField label="Status" value={form.country_status} onChange={value => setField("country_status", value)} options={["Active", "Inactive"]} required />
      <AdminField label="Deleted" value={form.del} onChange={value => setField("del", value)} options={["0", "1"]} />
    </AdminForm>
  ) : undefined;

  return <>
    <AdminRecordList
      title={'Manage Country'}
      description={'Maintain country codes, contact prefixes, and regional details.'}
      columns={columns}
      rows={records.data?.data ?? []}
      loading={records.isFetching}
      error={records.error instanceof Error ? records.error.message : ""}
      search={search}
      onSearchChange={setSearch}
      onSearch={(event: FormEvent) => {
        event.preventDefault();
        setPage(1);
        setAppliedSearch(search);
      }}
      onRefresh={() => { void records.refetch(); }}
      pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage}
      onView={setViewing}
      onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && (
      <AdminRecordView
        title={'Manage Country'}
        record={viewing}
        fields={detailFields}
        onClose={() => setViewing(null)}
      />
    )}
  </>;
}
