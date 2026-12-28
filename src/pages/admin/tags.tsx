import { useEffect, useState, useRef } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { AdminField, AdminForm } from "@/components/admin/form-controls";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listTags, createTag, updateTag, deleteTag } from "@/services/tags";


type Mode = "list" | "tag-type" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {"name": "", "idtp": "", "idc": "0", "ord": "0"};
// const columns: AdminColumn[] = [ {"key": "idtp", "label": "Type ID"},{"key": "name", "label": "Tag name"}
//   // , {"key": "idc", "label": "Category ID"}
  
//   , {"key": "ord", "label": "Order"}];
// const detailFields: AdminColumn[] = [...columns, ...[{"key": "added_by", "label": "Added by"}, {"key": "added_on", "label": "Added on"}]];

/////

function SearchableDropdown({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = options.find(option => option.value === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={dropdownRef} className="relative w-full space-y-2">

      <label className="text-sm font-medium text-gray-700">
        Tag type
      </label>

      {/* Main selection box */}
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          setSearch("");
        }}
        className="flex h-9 w-full items-center justify-between rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 hover:border-gray-300 focus:outline-none"
      >
        <span>
          {selected?.label || "Select Tag Type"}
        </span>

        <svg
          className={`h-4 w-4 text-gray-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="m7 10 5 5 5-5" />
        </svg>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

          {/* Search input */}
          <div className="flex h-11 items-center gap-2 border-b border-gray-100 px-3">

            <svg
              className="h-4 w-4 shrink-0 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="text"
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Type to search..."
              className="h-full w-full border-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:ring-0"
            />
          </div>

          {/* Options */}
          <div className="max-h-60 overflow-y-auto p-1">

            {/* Clear selection */}
            <button
              type="button"
              onClick={() => {
                onChange("");
                setSearch("");
                setOpen(false);
              }}
              className="w-full rounded-sm bg-indigo-50 px-3 py-2.5 text-left text-sm text-gray-500 hover:bg-indigo-100"
            >
              Clear selection
            </button>

            {filteredOptions.map(option => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setSearch("");
                  setOpen(false);
                }}
                className={`w-full rounded-sm px-3 py-2.5 text-left text-sm transition-colors ${
                  value === option.value
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-gray-800 hover:bg-indigo-50"
                }`}
              >
                {option.label}
              </button>
            ))}

            {filteredOptions.length === 0 && (
              <p className="px-3 py-3 text-sm text-gray-400">
                No results found.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}



export default function AdminTagsPage({ mode = "list" }: { mode?: Mode }) {
  const queryClient = useQueryClient();
  const variant = mode === 'tag-type' ? 'tag-type' : 'tags';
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
    queryKey: ["admin-tags", variant, page, appliedSearch],
    queryFn: () => listTags({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE, type: variant }),
  });
  

  ////code for fetching tag types to populate the dropdown for tag type selection when adding/editing a tag
  const tagTypes = useQuery({
  queryKey: ["admin-tag-types"],
  queryFn: () =>
    listTags({
      page: 1,
      limit: 1000,
      type: "tag-type",
    }),
});






////// 


const tagTypeMap = new Map(
  (tagTypes.data?.data ?? []).map(tag => [
    String(tag.id),
    String(tag.name ?? "")
  ])
);

const columns: AdminColumn[] =
  variant === "tag-type"
    ? [
        { key: "id", label: "ID" },
        { key: "name", label: "Tag Name" },
        { key: "ord", label: "Order" },
        { key: "added_by_name", label: "Added By" },
        { key: "added_on", label: "Added On" },
      ]
    : [
        { key: "id", label: "ID" },
        { key: "name", label: "Tag Name" },
        {
          key: "idtp",
          label: "Tag Type",
          render: row => {
            const id = String(row.idtp ?? "");
            const name = tagTypeMap.get(id);
            return `[${id}] ${name || "Unknown"}`;
          },
        },
        { key: "ord", label: "Order" },
        { key: "added_by_name", label: "Added By" },
        { key: "added_on", label: "Added On" },
      ];

const detailFields: AdminColumn[] = columns;



  // const save = useMutation({
  //   mutationFn: async () => {
  //     if (!form.name.trim()) throw new Error('Name is required');
  //     if (variant !== 'tag-type' && !form.idtp) throw new Error('Tag type ID is required');
  //     if (editing) return updateTag(editing.id, { ...form, type: variant }, { type: variant });
  //     return createTag(form, { type: variant });
  //   },
  //   onSuccess: async () => {
  //     setEditorOpen(false); setEditing(null); setForm(emptyForm); setFormError("");
  //     await queryClient.invalidateQueries({ queryKey: ["admin-tags"] });
  //     await queryClient.invalidateQueries({queryKey:["admin-member-options"]});
  //     await Swal.fire({ icon: "success", title: "Record saved", timer: 1000, showConfirmButton: false });
  //   },
  //   onError: error => setFormError(error instanceof Error ? error.message : "Save failed"),
  // });

  const save = useMutation({
  mutationFn: async () => {
    if (!form.name.trim()) throw new Error("Name is required");

    if (variant !== "tag-type" && !form.idtp) {
      throw new Error("Tag type ID is required");
      
    }

    const payload = {
      ...form,
      idtp: variant === "tag-type" ? "0" : form.idtp,
      type: variant,
    };

    if (editing) {
      return updateTag(editing.id, payload, { type: variant });
    }

    return createTag(payload, { type: variant });
  },

  onSuccess: async () => {
    setEditorOpen(false);
    setEditing(null);
    setForm(emptyForm);
    setFormError("");

    await queryClient.invalidateQueries({
      queryKey: ["admin-tags"],
    });

    await queryClient.invalidateQueries({
      queryKey: ["admin-member-options"],
    });

    await Swal.fire({
      icon: "success",
      title: "Record saved",
      timer: 1000,
      showConfirmButton: false,
    });
  },

  onError: error => {
    setFormError(
      error instanceof Error ? error.message : "Save failed"
    );
  },
});

  const remove = useMutation({
    mutationFn: async (id: string | number) => deleteTag(id, { type: variant }),
    onSuccess: async () => {await queryClient.invalidateQueries({ queryKey: ["admin-tags"] });await queryClient.invalidateQueries({queryKey:["admin-member-options"]});},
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

 const editor = editorOpen ? (
  <AdminForm
    title={editing ? "Edit record" : variant === "tag-type" ? "Tag Type" : "Manage Tags"}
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
  
{variant !== "tag-type" && (
  <SearchableDropdown
    value={form.idtp}
    onChange={value => setField("idtp", value)}
    options={(tagTypes.data?.data ?? []).map(tag => ({
      label: String(tag.name ?? ""),
      value: String(tag.id),
    }))}
  />
)}

    <AdminField
      label="Tag name"
      value={form.name}
      onChange={value => setField("name", value)}
      required
    />

    <AdminField
      label="Display order"
      value={form.ord}
      onChange={value => setField("ord", value)}
      type="number"
      required
    />
  </AdminForm>
) : undefined;

  return <>
    <AdminRecordList
      title={variant === 'tag-type' ? 'Tag Type' : 'Manage Tags'} description={'Manage position tags and categorized member tags.'} columns={columns}
      rows={records.data?.data ?? []} loading={records.isFetching} error={records.error instanceof Error ? records.error.message : ""}
      search={search} onSearchChange={setSearch} onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }} pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage} onView={setViewing} onEdit={openEdit}
      onDelete={confirmDelete}
      onAdd={openAdd}
      editor={editor}
    />
    {viewing && <AdminRecordView title={variant === 'tag-type' ? 'Tag Type' : 'Manage Tags'} record={viewing} fields={detailFields} onClose={() => setViewing(null)}/>}
  </>;
}
