import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type State = { id: number } & Record<string, unknown>;
export type StateInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listStates(options: ListOptions = {}): Promise<AdminResult<State[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/states?${params}`);
}

export function getState(id: string | number): Promise<AdminResult<State>> {
  return adminResponse(`/admin/states/${id}`);
}

export function createState(data: StateInput) {
  return adminResponse(`/admin/states`, { method: "POST", body: JSON.stringify(data) });
}

export function updateState(id: string | number, data: StateInput) {
  return adminResponse(`/admin/states/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteState(id: string | number) {
  return adminResponse(`/admin/states/${id}`, { method: "DELETE" });
}
