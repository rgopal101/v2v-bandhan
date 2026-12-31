
import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { Navigate, useSearchParams } from "react-router-dom";

import {
  AdminRecordList,
  DEFAULT_ADMIN_PAGE_SIZE,
} from "@/components/admin/record-list";

import type {
  AdminColumn,
  AdminRecord,
} from "@/components/admin/record-list";

import {
  listWebsitePages,
  deleteWebsitePage,
} from "@/services/website-pages";

function getContentPreview(value: unknown) {
  if (!value) return "—";

  return String(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: unknown;
}) {
  return (
    <div className="min-w-0 rounded-lg border border-gray-200 bg-white p-4">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="break-words text-sm font-medium text-gray-800">
        {value !== undefined && value !== null && value !== ""
          ? String(value)
          : "—"}
      </p>
    </div>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 bg-gray-50 px-5 py-4">
        <h3 className="font-semibold text-gray-800">
          {title}
        </h3>
      </div>

      <div className="p-5">
        {children}
      </div>
    </section>
  );
}

const columns: AdminColumn[] = [
  { key: "id", label: "ID" },
  { key: "page_title", label: "Page Title" },
  { key: "page_heading", label: "Page Heading" },
  { key: "page_slug", label: "Page Slug" },

  {
    key: "featured_image",
    label: "Featured Image",
    render: (row) =>
      row.featured_image ? (
        <img
          src={String(row.featured_image)}
          alt={String(row.page_title || "Page image")}
          className="h-14 w-16 rounded object-cover"
        />
      ) : (
        "—"
      ),
  },

  {
    key: "page_content",
    label: "Page Content",
    render: (row) => getContentPreview(row.page_content),
  },

  { key: "added_on", label: "Added On" },
];

const seoFields = [
  { key: "seo_title", label: "SEO Meta Title" },
  { key: "seo_description", label: "SEO Meta Description" },
  { key: "seo_keywords", label: "SEO Keywords" },
  { key: "canonical_url", label: "Canonical URL" },
  { key: "meta_robots", label: "Meta Robots" },
];

const ogFields = [
  { key: "og_title", label: "OG Title" },
  { key: "og_description", label: "OG Description" },
  { key: "og_image", label: "OG Image" },
];

const twitterFields = [
  { key: "twitter_card", label: "Twitter Card Type" },
  { key: "twitter_title", label: "Twitter Title" },
  { key: "twitter_description", label: "Twitter Description" },
  { key: "twitter_image", label: "Twitter Image" },
];


export default function AdminWebsitePagesPage() {
  const queryClient = useQueryClient();

  const [params, setParams] = useSearchParams();

  const page = Math.max(
    1,
    Number(params.get("page")) || 1
  );

  const appliedSearch = params.get("search") || "";

  const [search, setSearch] = useState(appliedSearch);

  const [viewing, setViewing] = useState<AdminRecord | null>(null);

  const [destination, setDestination] = useState("");

  const records = useQuery({
    queryKey: [
      "admin-website-pages",
      "pages",
      page,
      appliedSearch,
    ],

    queryFn: () =>
      listWebsitePages({
        search: appliedSearch,
        page,
        limit: DEFAULT_ADMIN_PAGE_SIZE,
      }),
  });

  const remove = useMutation({
    mutationFn: (id: string | number) =>
      deleteWebsitePage(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-website-pages"],
      });
    },

    onError: (error) =>
      Swal.fire({
        icon: "error",
        title: "Delete failed",
        text: error.message,
      }),
  });

  const change = (values: Record<string, string>) =>
    setParams((current) => {
      const next = new URLSearchParams(current);

      Object.entries(values).forEach(([key, value]) => {
        if (value) {
          next.set(key, value);
        } else {
          next.delete(key);
        }
      });

      return next;
    });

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

  if (destination) {
    return <Navigate to={destination} />;
  }

  // FULL PAGE DETAIL VIEW
  if (viewing) {
    return (
      <div className="space-y-6 pb-8">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Website Page Details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Complete information about this website page.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setViewing(null)}
            className="rounded-md bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            ← Back to Pages
          </button>
        </div>

        {/* Page Information */}
        <DetailSection title="Page Information">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">

            <InfoItem
              label="Page ID"
              value={viewing.id}
            />

            <InfoItem
              label="Page Title"
              value={viewing.page_title}
            />

            <InfoItem
              label="Page Slug"
              value={viewing.page_slug}
            />

            <div className="md:col-span-2 lg:col-span-3">
              <InfoItem
                label="Page Heading"
                value={viewing.page_heading}
              />
            </div>

            <InfoItem
              label="Status"
              value={
                Number(viewing.status) === 1
                  ? "Active"
                  : "Inactive"
              }
            />

            <InfoItem
              label="Added On"
              value={viewing.added_on}
            />

          </div>
        </DetailSection>

        {/* Featured Image */}
        <DetailSection title="Featured Image">
          {viewing.featured_image ? (
            <div>
              <img
                src={String(viewing.featured_image)}
                alt={String(viewing.page_title || "Featured image")}
                className="max-h-80 max-w-full rounded-lg border border-gray-200 object-contain"
              />

              <p className="mt-3 break-all text-xs text-gray-500">
                {String(viewing.featured_image)}
              </p>
            </div>
          ) : (
            <p className="text-sm text-gray-500">
              No featured image uploaded.
            </p>
          )}
        </DetailSection>

        {/* Complete Page Content */}
        <DetailSection title="Complete Page Content">
          {viewing.page_content ? (
            <iframe
              title="Website page content preview"
              srcDoc={String(viewing.page_content)}
              sandbox=""
              className="min-h-[500px] w-full rounded-lg border border-gray-200 bg-white"
            />
          ) : (
            <p className="text-sm text-gray-500">
              No page content available.
            </p>
          )}
        </DetailSection>

        {/* SEO Information */}
        <DetailSection title="SEO Settings">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {seoFields.map((field) => (
              <InfoItem
                key={field.key}
                label={field.label}
                value={viewing[field.key]}
              />
            ))}
          </div>
        </DetailSection>

        {/* Open Graph */}
        <DetailSection title="Open Graph Settings">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ogFields.map((field) => (
              <InfoItem
                key={field.key}
                label={field.label}
                value={viewing[field.key]}
              />
            ))}
          </div>
        </DetailSection>

        {/* Twitter */}
        <DetailSection title="Twitter Settings">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {twitterFields.map((field) => (
              <InfoItem
                key={field.key}
                label={field.label}
                value={viewing[field.key]}
              />
            ))}
          </div>
        </DetailSection>

        {/* Bottom Back Button */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setViewing(null)}
            className="rounded-md bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800"
          >
            ← Back to Pages
          </button>
        </div>

      </div>
    );
  }

  // NORMAL PAGE LIST
  return (
    <AdminRecordList
      addLabel="Add Page"
      title="Pages List"
      description="Manage your website pages and content."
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

        change({
          page: "1",
          search,
        });
      }}
      onRefresh={() => {
        void records.refetch();
      }}
      pagination={
        records.data?.pagination ?? {
          page,
          limit: 10,
          total: 0,
          pages: 1,
        }
      }
      onPageChange={(value) =>
        change({ page: String(value) })
      }
      onView={setViewing}
      onEdit={(row) =>
        setDestination(`/admin/pages/edit/${row.id}`)
      }
      onDelete={confirmDelete}
      onAdd={() =>
        setDestination("/admin/pages/add")
      }
    />
  );
}
