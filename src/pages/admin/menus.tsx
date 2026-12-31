
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";

import {
  AdminField,
  AdminForm,
} from "@/components/admin/form-controls";

import {
  AdminRecordList,
  DEFAULT_ADMIN_PAGE_SIZE,
} from "@/components/admin/record-list";

import type {
  AdminColumn,
  AdminRecord,
} from "@/components/admin/record-list";


import { AdminRecordView } from "@/components/admin/record-view";

import {
  listMenus,
  createMenu,
  updateMenu,
  deleteMenu,
} from "@/services/menus";

type Mode = "primary" | "secondary" | "add";

type FormState = Record<string, string>;


const emptyForm: FormState = {
  name: "",
  link: "",
  idmenu: "",
  ord: "0",
  icon: "",
};



// ========================================
// ADMIN MENUS PAGE
// ========================================

export default function AdminMenusPage({
  mode = "primary",
}: {
  mode?: Mode;
}) {
  const queryClient = useQueryClient();
  

  const variant =
    mode === "secondary" ? "secondary" : "primary";

    const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "name", label: "Menu name" },
  { key: "link", label: "Link" },

  ...(variant === "secondary"
    ? [
        // { key: "idmenu", label: "Parent ID" },
        { key: "primary_menu", label: "Primary menu" },
      ]
    : []),

  { key: "ord", label: "Display order" },
  { key: "icon", label: "Icon" },
  { key: "added_by_name", label: "Added by" },
];


const detailFields: AdminColumn[] = [
  ...columns,
  { key: "added_by", label: "Added by ID" },
  { key: "del", label: "Deleted" },
];

  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");

  const [appliedSearch, setAppliedSearch] = useState("");

  const [editorOpen, setEditorOpen] = useState(
    mode === "add"
  );

  const [editing, setEditing] =
    useState<AdminRecord | null>(null);

  const [viewing, setViewing] =
    useState<AdminRecord | null>(null);

  const [form, setForm] =
    useState<FormState>(emptyForm);

  const [formError, setFormError] = useState("");

  // ========================================
  // RESET ON MODE CHANGE
  // ========================================

  useEffect(() => {
    setPage(1);
    setSearch("");
    setAppliedSearch("");
    setEditing(null);
    setViewing(null);
    setForm(emptyForm);
    setFormError("");
    setEditorOpen(mode === "add");
  }, [mode]);

  // ========================================
  // FETCH MENUS
  // ========================================

  const records = useQuery({
    queryKey: [
      "admin-menus",
      variant,
      page,
      appliedSearch,
    ],

    queryFn: () =>
      listMenus({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE,
        type: variant,
      }),
  });


  // ========================================
// FETCH PRIMARY MENUS FOR PARENT DROPDOWN
// ========================================

const primaryMenus = useQuery({
  queryKey: ["admin-menus", "primary-dropdown"],

  queryFn: () =>
    listMenus({
      search: "",
      page: 1,
      limit: 100,
      type: "primary",
    }),

  enabled: variant === "secondary",
});

const primaryMenuOptions = (
  primaryMenus.data?.data ?? []
).map((menu: AdminRecord) => ({
  value: String(menu.id),
  label: String(menu.name),
}));

  // ========================================
  // CREATE / UPDATE MENU
  // ========================================

  const save = useMutation({
    mutationFn: async () => {
      if (!form.name.trim()) {
        throw new Error("Menu name is required");
      }

      if (!form.link.trim()) {
        throw new Error("Menu link is required");
      }

      if (
        variant === "secondary" &&
        Number(form.idmenu) <= 0
      ) {
        throw new Error(
          "Select a valid parent menu ID"
        );
      }

      if (
        variant === "primary" &&
        Number(form.idmenu) !== 0
      ) {
        throw new Error(
          "Primary menu must have parent ID 0"
        );
      }

      const payload = {
        ...form,
        idmenu:
          variant === "primary"
            ? "0"
            : form.idmenu,
        type: variant,
      };

      if (editing) {
        return updateMenu(
          editing.id,
          payload,
          { type: variant }
        );
      }

      return createMenu(
        payload,
        { type: variant }
      );
    },

    onSuccess: async () => {
      setEditorOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-menus"],
      });

      await Swal.fire({
        icon: "success",
        title: "Menu saved successfully",
        timer: 1200,
        showConfirmButton: false,
      });
    },

    onError: error => {
      setFormError(
        error instanceof Error
          ? error.message
          : "Save failed"
      );
    },
  });

  // ========================================
  // DELETE MENU (SOFT DELETE)
  // ========================================

  const remove = useMutation({
    mutationFn: async (id: string | number) =>
      deleteMenu(id, { type: variant }),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-menus"],
      });

      await Swal.fire({
        icon: "success",
        title: "Menu deleted successfully",
        timer: 1200,
        showConfirmButton: false,
      });
    },

    onError: error => {
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text:
          error instanceof Error
            ? error.message
            : "Request failed",
      });
    },
  });

  // ========================================
  // FORM HANDLERS
  // ========================================

  function setField(
    field: string,
    value: string
  ) {
    setForm(current => ({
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
        Object.keys(emptyForm).map(key => [
          key,
          String(row[key] ?? ""),
        ])
      )
    );

    setEditing(row);
    setFormError("");
    setEditorOpen(true);
  }

  // ========================================
  // DELETE CONFIRMATION
  // ========================================

  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({
      icon: "warning",
      title: "Delete this menu?",
      text: "This menu will be soft deleted.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (answer.isConfirmed) {
      remove.mutate(row.id);
    }
  }

  // ========================================
  // MENU FORM
  // ========================================

  const editor = editorOpen ? (
    <AdminForm
      title={
        editing
          ? "Edit Menu"
          : variant === "primary"
            ? "Add Primary Menu"
            : "Add Secondary Menu"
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
        label="Menu name"
        value={form.name}
        onChange={value =>
          setField("name", value)
        }
        required
      />

      <AdminField
        label="Legacy page link"
        value={form.link}
        onChange={value =>
          setField("link", value)
        }
        required
      />

     {variant === "secondary" && (
  <AdminField
    label="Primary Menu"
    value={form.idmenu}
    onChange={value =>
      setField("idmenu", value)
    }
    options={primaryMenuOptions}
    placeholder="Select Primary Menu"
    required
    disabled={primaryMenus.isLoading}
  />
)}

      <AdminField
        label="Display order"
        value={form.ord}
        onChange={value =>
          setField("ord", value)
        }
        type="number"
        required
      />

      <AdminField
        label="Icon name"
        value={form.icon}
        onChange={value =>
          setField("icon", value)
        }
      />
    </AdminForm>
  ) : undefined;

  // ========================================
  // RENDER
  // ========================================

  return (
    <>
      <AdminRecordList
        title={
          variant === "primary"
            ? "Primary Menu"
            : "Secondary Menu"
        }
        description="Manage database-driven navigation labels, links, parent menus and display order."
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
          title={
            variant === "primary"
              ? "Primary Menu Details"
              : "Secondary Menu Details"
          }
          record={viewing}
          fields={detailFields}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
