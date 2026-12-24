import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Member = { id: number } & Record<string, unknown>;
export type MemberInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listMembers(options: ListOptions = {}): Promise<AdminResult<Member[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/members?${params}`);
}

export function getMember(id: string | number): Promise<AdminResult<Member>> {
  return adminResponse(`/admin/members/${id}`);
}

export function createMember(data: MemberInput) {
  return adminResponse(`/admin/members`, { method: "POST", body: JSON.stringify(data) });
}

export function updateMember(id: string | number, data: MemberInput) {
  return adminResponse(`/admin/members/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteMember(id: string | number) {
  return adminResponse(`/admin/members/${id}`, { method: "DELETE" });
}
