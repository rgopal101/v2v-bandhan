import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type WebsitePage = { id: number } & Record<string, unknown>;
export type WebsitePageInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listWebsitePages(options: ListOptions = {}): Promise<AdminResult<WebsitePage[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/website-pages?${params}`);
}

export function getWebsitePage(id: string | number): Promise<AdminResult<WebsitePage>> {
  return adminResponse(`/admin/website-pages/${id}`);
}

export function createWebsitePage(data: WebsitePageInput) {
  return adminResponse(`/admin/website-pages`, { method: "POST", body: JSON.stringify(data) });
}

export function updateWebsitePage(id: string | number, data: WebsitePageInput) {
  return adminResponse(`/admin/website-pages/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteWebsitePage(id: string | number) {
  return adminResponse(`/admin/website-pages/${id}`, { method: "DELETE" });
}

export function uploadWebsitePageImage(file: File): Promise<AdminResult<{url:string}>> {
 const body=new FormData();body.append("image",file);
 return adminResponse("/admin/website-pages/images",{method:"POST",body});
}
