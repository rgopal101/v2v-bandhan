import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type MenuPermission = { id: number } & Record<string, unknown>;
export type MenuPermissionInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listMenuPermissions(options: ListOptions = {}): Promise<AdminResult<MenuPermission[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/menu-permissions?${params}`);
}

export function getMenuPermission(id: string | number): Promise<AdminResult<MenuPermission>> {
  return adminResponse(`/admin/menu-permissions/${id}`);
}

export function createMenuPermission(data: MenuPermissionInput) {
  return adminResponse(`/admin/menu-permissions`, { method: "POST", body: JSON.stringify(data) });
}

export function updateMenuPermission(id: string | number, data: MenuPermissionInput) {
  return adminResponse(`/admin/menu-permissions/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteMenuPermission(id: string | number) {
  return adminResponse(`/admin/menu-permissions/${id}`, { method: "DELETE" });
}
