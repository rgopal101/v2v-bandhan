import { useState } from "react";
import type { FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminRecordList, DEFAULT_ADMIN_PAGE_SIZE } from "@/components/admin/record-list";
import type { AdminColumn, AdminRecord } from "@/components/admin/record-list";
import { AdminRecordView } from "@/components/admin/record-view";
import { listLoginHistory } from "@/services/login-history";

const columns: AdminColumn[] = [
  { key: "idlogin", label: "User ID" },
  { key: "s_start", label: "Session start" },
  { key: "s_end", label: "Session end" },
  { key: "total", label: "Duration" },
  { key: "uf", label: "Session type" },
  { key: "end_by", label: "Ended by" },
];

export default function AdminLoginHistoryPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [viewing, setViewing] = useState<AdminRecord | null>(null);
  const records = useQuery({
    queryKey: ["admin-login-history", page, appliedSearch],
    queryFn: () => listLoginHistory({ search: appliedSearch, page, limit: DEFAULT_ADMIN_PAGE_SIZE }),
  });

  return <>
    <AdminRecordList
      title="Login History"
      description="Read-only staff session history; login records cannot be added, edited, or deleted here."
      columns={columns}
      rows={records.data?.data ?? []}
      loading={records.isFetching}
      error={records.error instanceof Error ? records.error.message : ""}
      search={search}
      onSearchChange={setSearch}
      onSearch={(event: FormEvent) => { event.preventDefault(); setPage(1); setAppliedSearch(search); }}
      onRefresh={() => { void records.refetch(); }}
      pagination={records.data?.pagination ?? { page, limit: DEFAULT_ADMIN_PAGE_SIZE, total: 0, pages: 1 }}
      onPageChange={setPage}
      onView={setViewing}
    />
    {viewing && <AdminRecordView title="Login History" record={viewing} fields={columns} onClose={() => setViewing(null)}/>}
  </>;
}
