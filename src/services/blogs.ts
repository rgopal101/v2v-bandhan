import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Blog = { id: number } & Record<string, unknown>;
export type BlogInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listBlogs(options: ListOptions = {}): Promise<AdminResult<Blog[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/blogs?${params}`);
}

export function getBlog(id: string | number): Promise<AdminResult<Blog>> {
  return adminResponse(`/admin/blogs/${id}`);
}

export function createBlog(data: BlogInput) {
  return adminResponse(`/admin/blogs`, { method: "POST", body: JSON.stringify(data) });
}

export function updateBlog(id: string | number, data: BlogInput) {
  return adminResponse(`/admin/blogs/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteBlog(id: string | number) {
  return adminResponse(`/admin/blogs/${id}`, { method: "DELETE" });
}
