import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listUsers, createUser, updateUser, deleteUser } from "@/services/users";
import { filter_Api } from "@/api/Index";

type Mode = "list" | "add" | "deleted";
type FormState = Record<string, string>;

const emptyForm: FormState = {
  full_name: "",
  emp_code: "",
  email: "",
  mobile: "",
  uname: "",
  new_password: "",
  doj: "",
  dob: "",
  id_gender: "",
  with_otp: "Yes",
  active_status: "1",
  addr: "",
  profile_pic: ""
};

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "full_name", label: "Full name" },
  { key: "emp_code", label: "Employee code" },
  { key: "email", label: "Email" },
  { key: "mobile", label: "Mobile" },
  { key: "uname", label: "Username" },
  { key: "active_status", label: "Active" },
  { key: "added_by_name", label: "Added by" },
  { key: "added_on", label: "Added date" },
];

const detailFields: AdminColumn[] = [
  ...columns,
  { key: "doj", label: "Date of joining" },
  { key: "dob", label: "Date of birth" },
  { key: "id_gender", label: "Gender" },
  { key: "addr", label: "Address" },
  { key: "last_login", label: "Last login" },
  { key: "added_by_name", label: "Added by" },
  { key: "added_on", label: "Added date" },
];

export default function AdminUsersPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = mode === "deleted" ? "deleted" : "active";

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
    queryKey: ["admin-users", variant, page, appliedSearch],
    queryFn: () =>
      listUsers({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE,
        status: variant
      }),
  });

  // Fetch Gender options from the existing filter API
  const genderOptions = useQuery({
    queryKey: ["user-gender-options"],
    queryFn: async () => {
      const response = await fetch(filter_Api);

      if (!response.ok) {
        throw new Error("Failed to load gender options");
      }

      const result = await response.json();

      return (result?.data?.gender ?? []).map((item: any) => ({
        label: item.name,
        value: String(item.id),
      }));
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!form.full_name.trim()) throw new Error("Full name is required");
      if (!form.email.trim()) throw new Error("Email is required");
      if (!form.uname.trim()) throw new Error("Uname is required");
      if (!String(form.id_gender ?? "").trim()) throw new Error("Gender is required");

      if (!editing && form.new_password.length < 8) {
        throw new Error("Login password must be at least 8 characters");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
        throw new Error("Enter a valid email address");
      }

      if (editing) return updateUser(editing.id, form, { status: variant });

      return createUser(form);
    },

    onSuccess: async () => {
      setEditorOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-users"]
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
    mutationFn: async (id: string | number) =>
      deleteUser(id, { status: variant }),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["admin-users"]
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
      title={
        editing
          ? "Edit record"
          : mode === "add"
            ? "Add User"
            : mode === "deleted"
              ? "Deleted User List"
              : "User List"
      }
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
        label="Full name"
        value={form.full_name}
        onChange={value => setField("full_name", value)}
        required
      />

      <AdminField
        label="Employee code"
        value={form.emp_code}
        onChange={value => setField("emp_code", value)}
      />

      <AdminField
        label="Email"
        value={form.email}
        onChange={value => setField("email", value)}
        type="email"
        required
      />

      <AdminField
        label="Mobile"
        value={form.mobile}
        onChange={value => setField("mobile", value)}
      />

      <AdminField
        label="Username"
        value={form.uname}
        onChange={value => setField("uname", value)}
        required
      />

      {!editing && (
        <AdminField
          label="Login password"
          type="password"
          required
          autoComplete="new-password"
          value={form.new_password}
          onChange={value => setField("new_password", value)}
        />
      )}

      <AdminField
        label="Date of joining"
        value={form.doj}
        onChange={value => setField("doj", value)}
        type="date"
      />

      <AdminField
        label="Date of birth"
        value={form.dob}
        onChange={value => setField("dob", value)}
        type="date"
      />

      <AdminField
        label="Gender"
        required
        value={form.id_gender}
        onChange={value => setField("id_gender", value)}
        options={genderOptions.data ?? []}
      />

      <AdminField
        label="Login with OTP"
        value={form.with_otp}
        onChange={value => setField("with_otp", value)}
        options={["Yes", "No"]}
      />

      <AdminField
        label="Active status"
        value={form.active_status}
        onChange={value => setField("active_status", value)}
        options={["1", "0"]}
      />

      <AdminField
        label="Address"
        value={form.addr}
        onChange={value => setField("addr", value)}
        type="textarea"
      />

      <AdminField
        label="Profile picture filename"
        value={form.profile_pic}
        onChange={value => setField("profile_pic", value)}
      />
    </AdminForm>
  ) : undefined;

  return (
    <>
      <AdminRecordList
        title={
          mode === "add"
            ? "Add User"
            : mode === "deleted"
              ? "Deleted User List"
              : "User List"
        }
        description="Manage staff accounts, access details, and active status."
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
        onView={row => {
          const selectedGender = genderOptions.data?.find(
            (item: { label: string; value: string }) =>
              item.value === String(row.id_gender)
          );

          setViewing({
            ...row,
            id_gender:
              selectedGender?.label ??
              (row.id_gender
                ? String(row.id_gender)
                : "Not specified")
          });
        }}
        onEdit={openEdit}
        onDelete={mode === "deleted" ? undefined : confirmDelete}
        onAdd={mode === "deleted" ? undefined : openAdd}
        editor={editor}
      />

      {viewing && (
        <AdminRecordView
          title={
            mode === "add"
              ? "Add User"
              : mode === "deleted"
                ? "Deleted User List"
                : "User List"
          }
          record={viewing}
          fields={detailFields}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}