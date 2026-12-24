import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type OnlineLead = { id: number } & Record<string, unknown>;
export type OnlineLeadInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listOnlineLeads(options: ListOptions = {}): Promise<AdminResult<OnlineLead[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/online-leads?${params}`);
}

export function getOnlineLead(id: string | number): Promise<AdminResult<OnlineLead>> {
  return adminResponse(`/admin/online-leads/${id}`);
}

export function updateOnlineLead(id: string | number, data: OnlineLeadInput) {
  return adminResponse(`/admin/online-leads/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteOnlineLead(id: string | number) {
  return adminResponse(`/admin/online-leads/${id}`, { method: "DELETE" });
}
