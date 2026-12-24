import { afterEach, describe, expect, it, vi } from "vitest";
import { clearAdminSession } from "@/lib/admin-api";
import { updateMember } from "@/services/members";
import { deleteCountry } from "@/services/countries";
import { listLoginHistory } from "@/services/login-history";

afterEach(() => { vi.unstubAllGlobals(); clearAdminSession(); });

function mockResponse() {
  const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ success: true, data: [], pagination: { page: 1, limit: 25, total: 0, pages: 1 } }))));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("independent admin API services", () => {
  it("keeps menu creation separate and preserves its primary or secondary view", async () => {
    const fetchMock = mockResponse();
    const { createMenu: create } = await import("@/services/menus");
    await create({ name: "Secondary", link: "s_menu.php" }, { type: "secondary" });
    const [url, options] = fetchMock.mock.calls[0];
    expect(new URL(url, "https://test.local").pathname).toMatch(/\/admin\/menus$/);
    expect(new URL(url, "https://test.local").searchParams.get("type")).toBe("secondary");
    expect(options.method).toBe("POST");
  });

  it("uses the users, members, countries, and login-history endpoints independently", async () => {
    const fetchMock = mockResponse();
    const { listUsers: users } = await import("@/services/users");
    await users({ status: "deleted", page: 2 });
    await updateMember(8, { first_name: "Updated" });
    await deleteCountry(4);
    await listLoginHistory({ search: "7" });
    const urls = fetchMock.mock.calls.map(call => String(call[0]));
    expect(urls[0]).toContain("/admin/users?");
    expect(urls[0]).toContain("status=deleted");
    expect(urls[1]).toContain("/admin/members/8");
    expect(urls[2]).toContain("/admin/countries/4");
    expect(urls[3]).toContain("/admin/login-history?");
    expect(fetchMock.mock.calls[1][1].method).toBe("PUT");
    expect(fetchMock.mock.calls[2][1].method).toBe("DELETE");
  });

  it("clears rejected sessions rather than treating token storage as authorization", async () => {
    sessionStorage.setItem("v2v_admin_token", "invalid-test-token");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ success: false, message: "Expired" }), { status: 401 })));
    await expect(listLoginHistory()).rejects.toThrow("Expired");
    expect(sessionStorage.getItem("v2v_admin_token")).toBeNull();
  });
});
