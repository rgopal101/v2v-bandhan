import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Testimonial = { id: number } & Record<string, unknown>;
export type TestimonialInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listTestimonials(options: ListOptions = {}): Promise<AdminResult<Testimonial[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/testimonials?${params}`);
}

export function getTestimonial(id: string | number): Promise<AdminResult<Testimonial>> {
  return adminResponse(`/admin/testimonials/${id}`);
}

export function createTestimonial(data: TestimonialInput) {
  return adminResponse(`/admin/testimonials`, { method: "POST", body: JSON.stringify(data) });
}

export function updateTestimonial(id: string | number, data: TestimonialInput) {
  return adminResponse(`/admin/testimonials/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteTestimonial(id: string | number) {
  return adminResponse(`/admin/testimonials/${id}`, { method: "DELETE" });
}
