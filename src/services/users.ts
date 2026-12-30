
import { adminResponse } from "@/lib/admin-api";
import type { AdminResult } from "@/lib/admin-api";

export type User = {
  id: number;
} & Record<string, unknown>;

export type UserInput = Record<string, unknown>;

export type ListOptions = {
  search?: string;
  page?: number;
  limit?: number;
};

export type UserListOptions = ListOptions & {
  status?: "active" | "deleted";
};

function queryString(
  options: Pick<UserListOptions, "status"> = {}
) {
  const params = new URLSearchParams();

  if (options.status) {
    params.set("status", options.status);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function listUsers(
  options: UserListOptions = {}
): Promise<AdminResult<User[]>> {
  const params = new URLSearchParams();

  if (options.search) params.set("search", options.search);
  if (options.page) params.set("page", String(options.page));
  if (options.limit) params.set("limit", String(options.limit));
  if (options.status) params.set("status", options.status);

  const query = params.toString();

  return adminResponse(
    `/admin/users${query ? `?${query}` : ""}`
  );
}

export function getUser(
  id: string | number,
  options: Pick<UserListOptions, "status"> = {}
): Promise<AdminResult<User>> {
  return adminResponse(
    `/admin/users/${id}${queryString(options)}`
  );
}

export function createUser(
  data: UserInput
): Promise<AdminResult<User>> {
  return adminResponse("/admin/users", {
    method: "POST",
    body: JSON.stringify(data)
  });
}

export function updateUser(
  id: string | number,
  data: UserInput,
  options: Pick<UserListOptions, "status"> = {}
): Promise<AdminResult<User>> {
  return adminResponse(
    `/admin/users/${id}${queryString(options)}`,
    {
      method: "PUT",
      body: JSON.stringify(data)
    }
  );
}

export function deleteUser(
  id: string | number,
  options: Pick<UserListOptions, "status"> = {}
): Promise<AdminResult<User>> {
  return adminResponse(
    `/admin/users/${id}${queryString(options)}`,
    {
      method: "DELETE"
    }
  );
}
