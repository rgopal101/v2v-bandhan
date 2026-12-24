import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Registration = { id: number } & Record<string, unknown>;
export type RegistrationInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listRegistrations(options: ListOptions = {}): Promise<AdminResult<Registration[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/registrations?${params}`);
}

export function getRegistration(id: string | number): Promise<AdminResult<Registration>> {
  return adminResponse(`/admin/registrations/${id}`);
}

export function updateRegistration(id: string | number, data: RegistrationInput) {
  return adminResponse(`/admin/registrations/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteRegistration(id: string | number) {
  return adminResponse(`/admin/registrations/${id}`, { method: "DELETE" });
}
