const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://api.v2vbandhan.com/api";
export function getAdminToken() { return sessionStorage.getItem("v2v_admin_token"); }
export async function adminRequest(path: string, options: RequestInit = {}) {
  const token = getAdminToken();
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) },
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.status === false) throw new Error(result.message || `Request failed (${response.status})`);
  return result.data;
}
