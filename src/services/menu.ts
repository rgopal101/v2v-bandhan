
import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Menu = {
  id: number;
  name: string;
  link?: string;
  idmenu: number;
  ord?: number;
  icon?: string;
  del?: number;
} & Record<string, unknown>;

export type MenuInput = Record<string, unknown>;

export type ListOptions = {
  search?: string;
  page?: number;
  limit?: number;
};

export type MenuListOptions = ListOptions & {
  type?: string;
};

export function listMenus(
  options: MenuListOptions = {}
): Promise<AdminResult<Menu[]>> {
  const params = new URLSearchParams();

  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.type) params.set("type", options.type);

  return adminResponse(`/admin/menus?${params}`);
}

export function getMenu(
  id: string | number,
  options: Pick<MenuListOptions, "type"> = {}
): Promise<AdminResult<Menu>> {
  const params = new URLSearchParams();

  if (options.type) params.set("type", options.type);

  return adminResponse(`/admin/menus/${id}?${params}`);
}

export function createMenu(
  data: MenuInput,
  options: Pick<MenuListOptions, "type"> = {}
) {
  const params = new URLSearchParams();

  if (options.type) params.set("type", options.type);

  return adminResponse(`/admin/menus?${params}`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateMenu(
  id: string | number,
  data: MenuInput,
  options: Pick<MenuListOptions, "type"> = {}
) {
  const params = new URLSearchParams();

  if (options.type) params.set("type", options.type);

  return adminResponse(`/admin/menus/${id}?${params}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteMenu(
  id: string | number,
  options: Pick<MenuListOptions, "type"> = {}
) {
  const params = new URLSearchParams();

  if (options.type) params.set("type", options.type);

  return adminResponse(`/admin/menus/${id}?${params}`, {
    method: "DELETE",
  });
}
