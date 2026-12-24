import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type Country = { id: number } & Record<string, unknown>;
export type CountryInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listCountries(options: ListOptions = {}): Promise<AdminResult<Country[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/countries?${params}`);
}

export function getCountry(id: string | number): Promise<AdminResult<Country>> {
  return adminResponse(`/admin/countries/${id}`);
}

export function createCountry(data: CountryInput) {
  return adminResponse(`/admin/countries`, { method: "POST", body: JSON.stringify(data) });
}

export function updateCountry(id: string | number, data: CountryInput) {
  return adminResponse(`/admin/countries/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteCountry(id: string | number) {
  return adminResponse(`/admin/countries/${id}`, { method: "DELETE" });
}
