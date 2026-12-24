import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type MembershipPlan = { id: number } & Record<string, unknown>;
export type MembershipPlanInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listMembershipPlans(options: ListOptions = {}): Promise<AdminResult<MembershipPlan[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/membership-plans?${params}`);
}

export function getMembershipPlan(id: string | number): Promise<AdminResult<MembershipPlan>> {
  return adminResponse(`/admin/membership-plans/${id}`);
}

export function createMembershipPlan(data: MembershipPlanInput) {
  return adminResponse(`/admin/membership-plans`, { method: "POST", body: JSON.stringify(data) });
}

export function updateMembershipPlan(id: string | number, data: MembershipPlanInput) {
  return adminResponse(`/admin/membership-plans/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteMembershipPlan(id: string | number) {
  return adminResponse(`/admin/membership-plans/${id}`, { method: "DELETE" });
}
