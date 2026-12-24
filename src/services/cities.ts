import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type City = { id: number } & Record<string, unknown>;
export type CityInput = Record<string, unknown>;
export type ListOptions = { search?: string; page?: number; limit?: number };

export function listCities(options: ListOptions = {}): Promise<AdminResult<City[]>> {
  const params = new URLSearchParams();
  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  return adminResponse(`/admin/cities?${params}`);
}

export function getCity(id: string | number): Promise<AdminResult<City>> {
  return adminResponse(`/admin/cities/${id}`);
}

export function createCity(data: CityInput) {
  return adminResponse(`/admin/cities`, { method: "POST", body: JSON.stringify(data) });
}

export function updateCity(id: string | number, data: CityInput) {
  return adminResponse(`/admin/cities/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteCity(id: string | number) {
  return adminResponse(`/admin/cities/${id}`, { method: "DELETE" });
}
