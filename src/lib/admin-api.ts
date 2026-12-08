const API_BASE = (import.meta.env.VITE_API_BASE_URL || "https://api.v2vbandhan.com/api").replace(/\/$/, "");
export function getAdminToken() { return sessionStorage.getItem("v2v_admin_token"); }
export function clearAdminSession() { sessionStorage.removeItem("v2v_admin_token"); sessionStorage.removeItem("v2v_admin_user"); }
export type AdminResult<T> = { data: T; pagination?: { page: number; limit: number; total: number; pages: number }; permissions?: { create: boolean; update: boolean; delete: boolean } };
export class AdminApiError extends Error { constructor(message: string, public status: number) {super(message);} }
export async function adminResponse<T = unknown>(path: string, options: RequestInit = {}): Promise<AdminResult<T>> {
  const token = getAdminToken();
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE}${path}`, {...options, headers});
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.status === false) {
    if (response.status === 401 && path !== "/auth/login") { clearAdminSession(); window.dispatchEvent(new Event("admin-session-expired")); }
    throw new AdminApiError(result?.message || `Request failed (${response.status})`, response.status);
  }
  if (!result || !Object.hasOwn(result, "data")) throw new AdminApiError("The admin service returned an unsupported response. Deploy the updated Node API.", 502);
  return result;
}
export async function adminRequest(path: string, options: RequestInit = {}) { return (await adminResponse(path, options)).data as any; }
