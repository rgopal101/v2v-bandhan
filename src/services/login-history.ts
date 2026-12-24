import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type LoginHistory = { id: number } & Record<string, unknown>;
export type LoginHistoryInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listLoginHistory(options: ListOptions = {}): Promise<AdminResult<LoginHistory[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/login-history?${params}`);
}

export function getLoginHistory(id: string | number): Promise<AdminResult<LoginHistory>> {
  return adminResponse(`/admin/login-history/${id}`);
}

