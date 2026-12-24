import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type LocalLead = { id: number } & Record<string, unknown>;
export type LocalLeadInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };
export type LocalLeadListOptions = ListOptions & { view?: string };

export function listLocalLeads(options: LocalLeadListOptions = {}): Promise<AdminResult<LocalLead[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.view) params.set("view", options.view);
  return adminResponse(`/admin/local-leads?${params}`);
}

export function getLocalLead(id: string | number, options: Pick<LocalLeadListOptions, "view"> = {}): Promise<AdminResult<LocalLead>> {
  const params = new URLSearchParams();
  if (options.view) params.set("view", options.view);
  return adminResponse(`/admin/local-leads/${id}?${params}`);
}

export function createLocalLead(data: LocalLeadInput) {
  return adminResponse(`/admin/local-leads`, { method: "POST", body: JSON.stringify(data) });
}

export function updateLocalLead(id: string | number, data: LocalLeadInput, options: Pick<LocalLeadListOptions, "view"> = {}) {
  const params = new URLSearchParams();
  if (options.view) params.set("view", options.view);
  return adminResponse(`/admin/local-leads/${id}?${params}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteLocalLead(id: string | number, options: Pick<LocalLeadListOptions, "view"> = {}) {
  const params = new URLSearchParams();
  if (options.view) params.set("view", options.view);
  return adminResponse(`/admin/local-leads/${id}?${params}`, { method: "DELETE" });
}
