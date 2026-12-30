
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import {
  listMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deleteMembershipPlan,
} from "@/services/membership-plans";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {
  plan_type: "",
  plan_duration: "",
  registration_fee: "",
  registration_currency: "INR",
  success_fee: "",
  features: "",
  package_note: "",
  content: "",
};

// Fields displayed in the table
const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "plan_type", label: "Plan" },
  { key: "plan_duration", label: "Duration" },
  { key: "registration_fee", label: "Registration fee" },
  { key: "registration_currency", label: "Currency" },
  { key: "success_fee", label: "Success fee" },
  { key: "added_on", label: "Added date" },
  { key: "added_by", label: "Added by" },
];

// All fields displayed in View Details
const detailFields: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "plan_type", label: "Plan" },
  { key: "plan_duration", label: "Duration" },
  { key: "registration_fee", label: "Registration fee" },
  { key: "registration_currency", label: "Currency" },
  { key: "success_fee", label: "Success fee" },
  { key: "features", label: "Features" },
  { key: "package_note", label: "Package note" },
  { key: "content", label: "Content" },
  { key: "added_on", label: "Added date" },
  { key: "added_by", label: "Added by" },
  { key: "del", label: "Deleted" },
];

export default function AdminMembershipPlansPage({
  mode = "list",
}: {
  mode?: Mode;
}) {
  const queryClient = useQueryClient();
  const variant = "plans";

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
    queryKey: ["admin-membership-plans", variant, page, appliedSearch],
    queryFn: () =>
      listMembershipPlans({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE,
      }),
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.plan_type.trim()) {
        throw new Error("Plan type is required");
      }

      if (
        Number(form.registration_fee || 0) < 0 ||
        Number(form.success_fee || 0) < 0
      ) {
        throw new Error("Fees cannot be negative");
      }

      if (editing) {
        return updateMembershipPlan(editing.id, form);
      }

      return createMembershipPlan(form);
    },
    onSuccess: async () => {
      setEditorOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-membership-plans"],
      });

      await Swal.fire({
        icon: "success",
        title: "Record saved",
        timer: 1000,
        showConfirmButton: false,
      });
    },
    onError: (error) =>
      setFormError(
        error instanceof Error ? error.message : "Save failed"
      ),
  });

  const remove = useMutation({
    mutationFn: async (id: string | number) =>
      deleteMembershipPlan(id),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["admin-membership-plans"],
      }),
    onError: (error) =>
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text:
          error instanceof Error ? error.message : "Request failed",
      }),
  });

  function setField(field: string, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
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
        Object.keys(emptyForm).map((key) => [
          key,
          String(row[key] ?? ""),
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
      confirmButtonText: "Delete",
    });

    if (answer.isConfirmed) {
      remove.mutate(row.id);
    }
  }

  const editor = editorOpen ? (
    <AdminForm
      title={editing ? "Edit record" : mode === "add" ? "Add Membership" : "Membership List"}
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
        label="Plan name"
        value={form.plan_type}
        onChange={(value) => setField("plan_type", value)}
        required
      />

      <AdminField
        label="Duration"
        value={form.plan_duration}
        onChange={(value) => setField("plan_duration", value)}
      />

      <AdminField
        label="Registration fee"
        value={form.registration_fee}
        onChange={(value) => setField("registration_fee", value)}
      />

      <AdminField
        label="Currency"
        value={form.registration_currency}
        onChange={(value) => setField("registration_currency", value)}
        required
      />

      <AdminField
        label="Success fee"
        value={form.success_fee}
        onChange={(value) => setField("success_fee", value)}
      />

      <AdminField
        label="Features"
        value={form.features}
        onChange={(value) => setField("features", value)}
        type="textarea"
      />

      <AdminField
        label="Package note"
        value={form.package_note}
        onChange={(value) => setField("package_note", value)}
        type="textarea"
      />

      <AdminField
        label="Additional content"
        value={form.content}
        onChange={(value) => setField("content", value)}
        type="textarea"
      />
    </AdminForm>
  ) : undefined;

  return (
    <>
      <AdminRecordList
        title={mode === "add" ? "Add Membership" : "Membership List"}
        description="Manage plan pricing, duration, benefits, and package notes."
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
            pages: 1,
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
          title="Membership Details"
          record={viewing}
          fields={detailFields}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
