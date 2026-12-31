import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

// export type Tag = { id: number } & Record<string, unknown>;

export type Tag = {
  id: number;
  name: string;
  idtp: number;
  idc: number;
  ord: number;
  added_on: string;
  added_by: number;
  added_by_name: string;
  del: number;
};

export type TagInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };
// export type TagListOptions = ListOptions & { type?: string };
export type TagListOptions = ListOptions & {
  type?: string;
  idtp?: number;
};

export function listTags(options: TagListOptions = {}): Promise<AdminResult<Tag[]>> {
  
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.type) params.set("type", options.type);
  if (options.idtp !== undefined) {
  params.set("idtp", String(options.idtp));
}
  return adminResponse(`/admin/tags?${params}`);
}

export function getTag(id: string | number, options: Pick<TagListOptions, "type"> = {}): Promise<AdminResult<Tag>> {
  const params = new URLSearchParams();
  if (options.type) params.set("type", options.type);
  return adminResponse(`/admin/tags/${id}?${params}`);
}

export function createTag(data: TagInput, options: Pick<TagListOptions, "type"> = {}) {
  const params = new URLSearchParams();
  if (options.type) params.set("type", options.type);
  return adminResponse(`/admin/tags?${params}`, { method: "POST", body: JSON.stringify(data) });
}

export function updateTag(id: string | number, data: TagInput, options: Pick<TagListOptions, "type"> = {}) {
  const params = new URLSearchParams();
  if (options.type) params.set("type", options.type);
  return adminResponse(`/admin/tags/${id}?${params}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteTag(id: string | number, options: Pick<TagListOptions, "type"> = {}) {
  const params = new URLSearchParams();
  if (options.type) params.set("type", options.type);
  return adminResponse(`/admin/tags/${id}?${params}`, { method: "DELETE" });
}
