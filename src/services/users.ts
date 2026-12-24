import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type User = { id: number } & Record<string, unknown>;
export type UserInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };
export type UserListOptions = ListOptions & { status?: string };

export function listUsers(options: UserListOptions = {}): Promise<AdminResult<User[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.status) params.set("status", options.status);
  return adminResponse(`/admin/users?${params}`);
}

export function getUser(id: string | number, options: Pick<UserListOptions, "status"> = {}): Promise<AdminResult<User>> {
  const params = new URLSearchParams();
  if (options.status) params.set("status", options.status);
  return adminResponse(`/admin/users/${id}?${params}`);
}

export function createUser(data: UserInput) {
  return adminResponse(`/admin/users`, { method: "POST", body: JSON.stringify(data) });
}

export function updateUser(id: string | number, data: UserInput, options: Pick<UserListOptions, "status"> = {}) {
  const params = new URLSearchParams();
  if (options.status) params.set("status", options.status);
  return adminResponse(`/admin/users/${id}?${params}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteUser(id: string | number, options: Pick<UserListOptions, "status"> = {}) {
  const params = new URLSearchParams();
  if (options.status) params.set("status", options.status);
  return adminResponse(`/admin/users/${id}?${params}`, { method: "DELETE" });
}
