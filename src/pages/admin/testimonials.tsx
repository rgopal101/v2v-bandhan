
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import DOMPurify from "dompurify";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";

import { AdminForm, AdminField } from "@/components/admin/form-controls";
import { PageContentEditor } from "@/components/admin/page-content-editor";
import { PageImageField } from "@/components/admin/page-image-field";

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
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "@/services/testimonials";

type Mode = "list" | "add";
type FormState = Record<string, string>;

const emptyForm: FormState = {
  title: "",
  rating: "5",
  location: "",
  year: "",
  featured_image: "",
  message: "",
};

// Resolve complete image URLs and older filename-only records.
function getImageUrl(value: unknown): string {
  const image = String(value ?? "").trim();

  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `https://api.v2vbandhan.com/api/public/page-images/${image.replace(/^\/+/, "")}`;
}

// Convert HTML testimonial content into readable table preview text.
function getStoryText(value: unknown): string {
  const html = String(value ?? "");

  if (!html.trim()) return "";

  const cleanHtml = DOMPurify.sanitize(html);

  const element = document.createElement("div");
  element.innerHTML = cleanHtml;

  return (element.textContent || element.innerText || "")
    .replace(/\s+/g, " ")
    .trim();
}

// Table columns.
const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "title", label: "Title" },
  { key: "location", label: "Location" },
  { key: "rating", label: "Rating" },
  { key: "year", label: "Year" },

  {
    key: "message",
    label: "Story",
    render: (row: AdminRecord) => {
      const story = getStoryText(row.message);

      return (
        <span
          className="block max-w-[280px] truncate"
          title={story}
        >
          {story || "No testimonial content"}
        </span>
      );
    },
  },

  {
    key: "featured_image",
    label: "Featured image",
    render: (row: AdminRecord) => {
      const imageUrl = getImageUrl(row.featured_image);

      if (!imageUrl) {
        return (
          <span className="text-muted-foreground">
            No image uploaded
          </span>
        );
      }

      return (
        <img
          src={imageUrl}
          alt={String(row.title ?? "Testimonial")}
          loading="lazy"
          className="h-12 w-16 rounded border border-border object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      );
    },
  },

  { key: "created_at", label: "Added on" },
];

// Fields displayed inside the View popup.
const detailFields: AdminColumn[] = columns.map((field) => {
  if (field.key === "featured_image") {
    return {
      ...field,
      render: (row: AdminRecord) => {
        const imageUrl = getImageUrl(row.featured_image);

        if (!imageUrl) {
          return (
            <span className="text-muted-foreground">
              No image uploaded
            </span>
          );
        }

        return (
          <img
            src={imageUrl}
            alt={String(row.title ?? "Testimonial")}
            loading="lazy"
            className="max-h-48 w-full max-w-sm rounded-md border border-border object-contain"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        );
      },
    };
  }

  if (field.key === "message") {
    return {
      ...field,
      render: (row: AdminRecord) => {
        const html = String(row.message ?? "");

        if (!html.trim()) {
          return (
            <span className="text-muted-foreground">
              No testimonial content
            </span>
          );
        }

        return (
          <div
            className="prose prose-sm max-w-none break-words dark:prose-invert"
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(html),
            }}
          />
        );
      },
    };
  }

  return field;
});

export default function AdminTestimonialsPage({
  mode = "list",
}: {
  mode?: Mode;
}) {
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");

  const [editorOpen, setEditorOpen] = useState(mode === "add");
  const [editing, setEditing] = useState<AdminRecord | null>(null);
  const [viewing, setViewing] = useState<AdminRecord | null>(null);

  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const [imageBusy, setImageBusy] = useState(false);

  useEffect(() => {
    setPage(1);
    setSearch("");
    setAppliedSearch("");
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setEditorOpen(mode === "add");
    setImageBusy(false);
  }, [mode]);

  // Fetch testimonials.
  const records = useQuery({
    queryKey: ["admin-testimonials", page, appliedSearch],
    queryFn: () =>
      listTestimonials({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE,
      }),
  });

  // Save testimonial.
  const save = useMutation({
    mutationFn: async () => {
      if (!form.title.trim()) {
        throw new Error("Testimonial title is required.");
      }

      if (!form.rating.trim()) {
        throw new Error("Rating is required.");
      }

      const rating = Number(form.rating);

      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        throw new Error("Rating must be between 1 and 5.");
      }

      if (imageBusy) {
        throw new Error("Please wait for the image upload to finish.");
      }

      const payload = {
        ...form,
        title: form.title.trim(),
        rating: String(rating),
        location: form.location.trim(),
        year: form.year.trim(),
        featured_image: form.featured_image.trim(),
        message: form.message,
      };

      if (editing) {
        return updateTestimonial(editing.id, payload);
      }

      return createTestimonial(payload);
    },

    onSuccess: async () => {
      setEditorOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");

      await queryClient.invalidateQueries({
        queryKey: ["admin-testimonials"],
      });

      await Swal.fire({
        icon: "success",
        title: "Testimonial saved",
        timer: 1200,
        showConfirmButton: false,
      });
    },

    onError: (error) => {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save testimonial."
      );
    },
  });

  // Delete testimonial.
  const remove = useMutation({
    mutationFn: async (id: string | number) =>
      deleteTestimonial(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-testimonials"],
      });

      Swal.fire({
        icon: "success",
        title: "Testimonial deleted",
        timer: 1200,
        showConfirmButton: false,
      });
    },

    onError: (error) => {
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
    setImageBusy(false);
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
    setImageBusy(false);
    setEditorOpen(true);
  }

  async function confirmDelete(row: AdminRecord) {
    const answer = await Swal.fire({
      icon: "warning",
      title: "Delete this testimonial?",
      text: "This action cannot be undone.",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (answer.isConfirmed) {
      remove.mutate(row.id);
    }
  }

  const handleImageBusy = useCallback((busy: boolean) => {
    setImageBusy(busy);
  }, []);

  // Add / Edit form.
  const editor = editorOpen ? (
    <AdminForm
      title={editing ? "Edit Testimonial" : "Add Testimonial"}
      saving={save.isPending || imageBusy}
      error={formError}
      onCancel={() => {
        setEditorOpen(false);
        setEditing(null);
        setFormError("");
      }}
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        setFormError("");
        save.mutate();
      }}
    >
      <AdminField
        label="Testimonial Title"
        value={form.title}
        onChange={(value) => setField("title", value)}
        placeholder="Enter testimonial title"
        required
      />

      <AdminField
        label="Location"
        value={form.location}
        onChange={(value) => setField("location", value)}
        placeholder="Enter location"
      />

      {/* Keep the original rating input. */}
      <AdminField
        label="Rating"
        value={form.rating}
        onChange={(value) => setField("rating", value)}
        type="number"
        min={1}
        max={5}
        required
      />

      <AdminField
        label="Year"
        value={form.year}
        onChange={(value) => setField("year", value)}
        type="number"
        placeholder="Enter year"
      />

      {/* Image upload with Browse option. */}
      <div className="min-w-0 md:col-span-2">
        <PageImageField
          label="Testi Image"
          value={form.featured_image}
          onChange={(url) => setField("featured_image", url)}
          onBusy={handleImageBusy}
        />
      </div>

      {/* Rich text testimonial editor. */}
      <div className="min-w-0 md:col-span-2">
        <label className="mb-2 block text-xs font-semibold text-foreground">
          Testimonial
        </label>

        <PageContentEditor
          key={editing?.id ?? "new-testimonial"}
          value={form.message}
          onChange={(value) => setField("message", value)}
          onBusy={handleImageBusy}
        />
      </div>
    </AdminForm>
  ) : undefined;

  return (
    <>
      <AdminRecordList
        title={mode === "add" ? "Add Testimonial" : "Testimonial List"}
        description="Manage couple stories, ratings, locations, and publication images."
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
          title="Testimonial Details"
          record={viewing}
          fields={detailFields}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  );
}
