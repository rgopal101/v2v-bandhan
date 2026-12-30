import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.resetModules(); });

describe("shared live API configuration", () => {
  it("uses the confirmed service for public, member, and admin calls", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "https://api.v2vbandhan.com/api/");
    vi.resetModules();
    const endpoints = await import("@/api/Index");
    expect(endpoints.country).toBe("https://api.v2vbandhan.com/api/public/countries");
    expect(endpoints.login).toBe("https://api.v2vbandhan.com/api/public/member-login");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: {} }) });
    vi.stubGlobal("fetch", fetchMock);
    const { adminResponse } = await import("@/lib/admin-api");
    await adminResponse("/auth/me");
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.v2vbandhan.com/api/auth/me");
  });

  it("supports local development forwarding to the same live service", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "/api");
    vi.resetModules();
    const endpoints = await import("@/api/Index");
    expect(endpoints.country).toBe("/api/public/countries");
  });

  it("uses the live service on hosted previews instead of returning the website HTML", async () => {
    const { resolveApiBase } = await import("@/lib/api-base");
    expect(resolveApiBase("/api", "id-preview--3c6ff3b4-5015-40e4-82a0-1c4e400456fb.lovable.app")).toBe("https://api.v2vbandhan.com/api");
    expect(resolveApiBase("/api", "localhost")).toBe("/api");
  });
});