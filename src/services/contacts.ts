import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Contact = { id: number } & Record<string, unknown>;
export type ContactInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listContacts(options: ListOptions = {}): Promise<AdminResult<Contact[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/contacts?${params}`);
}

export function getContact(id: string | number): Promise<AdminResult<Contact>> {
  return adminResponse(`/admin/contacts/${id}`);
}

export function updateContact(id: string | number, data: ContactInput) {
  return adminResponse(`/admin/contacts/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteContact(id: string | number) {
  return adminResponse(`/admin/contacts/${id}`, { method: "DELETE" });
}
