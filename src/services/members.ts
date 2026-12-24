import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Member = { id: number } & Record<string, unknown>;
export type MemberInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };
export type MemberChoice = { id: string | number; name: string; idc?: number };
export type MemberFilters = { gender: MemberChoice[]; religion: MemberChoice[]; caste: MemberChoice[]; marital_status: MemberChoice[]; profile_created_by: MemberChoice[]; profession?: MemberChoice[] };

export async function memberDropdowns() {
  const [filters, tongues, countries] = await Promise.all([
    adminResponse<MemberFilters>("/public/filters"),
    adminResponse<MemberChoice[]>("/public/tags?idtp=558"),
    adminResponse<MemberChoice[]>("/public/countries"),
  ]);
  return { ...filters.data, mother_tongue: tongues.data, countries: countries.data };
}

export async function memberLocations(type: "state" | "city", parentId: string) {
  const params = new URLSearchParams({ type, [type === "state" ? "country_id" : "state_id"]: parentId });
  return (await adminResponse<MemberChoice[]>(`/public/locations?${params}`)).data;
}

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

export type MemberOptions = Record<string, MemberChoice[]>;
export async function memberOptions(): Promise<MemberOptions> {return (await adminResponse<MemberOptions>("/admin/members/options")).data;}
