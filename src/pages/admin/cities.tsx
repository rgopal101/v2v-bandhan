
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listCities, createCity, updateCity, deleteCity } from "@/services/cities";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {
  name: "",
  state_id: "",
  state_code: "",
  country_id: "",
  country_code: "",
  type: "",
  latitude: "",
  longitude: "",
  timezone: ""
};

// All city database fields
const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "City" },
  { key: "state_id", label: "State ID" },
  { key: "state_code", label: "State code" },
  { key: "country_id", label: "Country ID" },
  { key: "country_code", label: "Country code" },
  { key: "type", label: "Place type" },
 
  { key: "timezone", label: "Timezone" }
];

const detailFields: AdminColumn[] = [
  ...columns, { key: "latitude", label: "Latitude" },
  { key: "longitude", label: "Longitude" },
];

export default function AdminCitiesPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = "cities";

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [editorOpen, setEditorOpen] = useState(mode === "add");
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [viewing, setViewing] = useState<AdminRecord | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setPage(1);
    setSearch("");
    setAppliedSearch("");
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setEditorOpen(mode === "add");
  }, [mode]);

  const records = useQuery({
    queryKey: ["admin-cities", variant, page, appliedSearch],
    queryFn: () =>
      listCities({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE
      }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) throw new Error("Name is required");
      if (!form.state_id.trim()) throw new Error("State id is required");
      if (!form.state_code.trim()) throw new Error("State code is required");
      if (!form.country_id.trim()) throw new Error("Country id is required");
      if (!form.country_code.trim()) throw new Error("Country code is required");
      if (!form.latitude.trim()) throw new Error("Latitude is required");
      if (!form.longitude.trim()) throw new Error("Longitude is required");

      if (form.country_code.trim().length !== 2) {
        throw new Error("Country code must contain 2 characters");
      }

      if (editing) return updateCity(editing.id, form);

      return createCity(form);
    },

    onSuccess: async () => {
      setEditorOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-cities"]
      });

      await Swal.fire({
        icon: "success",
        title: "Record saved",
        timer: 1000,
        showConfirmButton: false
      });
    },

    onError: error =>
      setFormError(
        error instanceof Error ? error.message : "Save failed"
      ),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteCity(id),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["admin-cities"]
      }),

    onError: error =>
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: error instanceof Error ? error.message : "Request failed"
      }),
  });

  function setField(field: string, value: string) {
    setForm(current => ({
      ...current,
      [field]: value
    }));
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setEditorOpen(true);
  }

  function openEdit(row: AdminRecord) {
    setForm(
      Object.fromEntries(
        Object.keys(emptyForm).map(key => [
          key,
          String(row[key] ?? "")
        ])
      )
    );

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

    if (answer.isConfirmed) {
      remove.mutate(row.id);
    }
  }

  const editor = editorOpen ? (
    <AdminForm
      title={editing ? "Edit record" : "Manage City"}
      saving={save.isPending}
      error={formError}
      onCancel={() => {
        setEditorOpen(false);
        setEditing(null);
      }}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <AdminField
        label="City name"
        value={form.name}
        onChange={value => setField("name", value)}
        required
      />

      <AdminField
        label="State ID"
        value={form.state_id}
        onChange={value => setField("state_id", value)}
        type="number"
        required
      />

      <AdminField
        label="State code"
        value={form.state_code}
        onChange={value => setField("state_code", value)}
        required
      />

      <AdminField
        label="Country ID"
        value={form.country_id}
        onChange={value => setField("country_id", value)}
        type="number"
        required
      />

      <AdminField
        label="Country code"
        value={form.country_code}
        onChange={value => setField("country_code", value)}
        required
      />

      <AdminField
        label="Place type"
        value={form.type}
        onChange={value => setField("type", value)}
      />

      <AdminField
        label="Latitude"
        value={form.latitude}
        onChange={value => setField("latitude", value)}
        type="number"
        step="any"
        required
      />

      <AdminField
        label="Longitude"
        value={form.longitude}
        onChange={value => setField("longitude", value)}
        type="number"
        step="any"
        required
      />

      <AdminField
        label="Timezone"
        value={form.timezone}
        onChange={value => setField("timezone", value)}
      />
    </AdminForm>
  ) : undefined;

  return (
    <>
      <AdminRecordList
        title="Manage City"
        description="Maintain cities and their state and country relationships."
        columns={columns}
        rows={records.data?.data ?? []}
        loading={records.isFetching}
        error={
          records.error instanceof Error
            ? records.error.message
            : ""
        }
        search={search}
        onSearchChange={setSearch}
        onSearch={(event: FormEvent) => {
          event.preventDefault();
          setPage(1);
          setAppliedSearch(search);
        }}
        onRefresh={() => {
          void records.refetch();
        }}
        pagination={
          records.data?.pagination ?? {
            page,
            limit: DEFAULT_ADMIN_PAGE_SIZE,
            total: 0,
            pages: 1
          }
        }
        onPageChange={setPage}
        onView={setViewing}
        onEdit={openEdit}
        onDelete={confirmDelete}
        onAdd={openAdd}
        editor={editor}
      />

      {viewing && (
        <AdminRecordView
          title="Manage City"
          record={viewing}
          fields={detailFields}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
