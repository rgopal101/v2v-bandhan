// Local development can use Vite's /api proxy; hosted previews and production must call the live service directly.
export const LIVE_API_BASE = "https://api.v2vbandhan.com/api";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function resolveApiBase(configured?: string, hostname = "") {
  const value = (configured?.trim() || LIVE_API_BASE).replace(/\/+$/, "");
  return value.startsWith("/") && hostname && !LOCAL_HOSTS.has(hostname) ? LIVE_API_BASE : value;
}

export const API_BASE = resolveApiBase(import.meta.env.VITE_API_BASE_URL, typeof window === "undefined" ? "" : window.location.hostname);
