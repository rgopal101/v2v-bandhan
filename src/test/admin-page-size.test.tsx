import type { ComponentType } from "react";
import { MemoryRouter } from "react-router-dom";
import { cleanup, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

// Form-only editors do not request lists or have pagination.
const pages = import.meta.glob<{ default: ComponentType }>(["../pages/admin/*.tsx", "!../pages/admin/website-page-editor.tsx"]);

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("admin default page size", () => {
  for (const [path, load] of Object.entries(pages)) {
    it(`${path} requests ten entries per page`, async () => {
      const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ success: true, data: [], pagination: { page: 1, limit: 10, total: 0, pages: 1 } }))));
      vi.stubGlobal("fetch", fetchMock);
      const { default: Page } = await load();
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      render(<QueryClientProvider client={client}><MemoryRouter><Page /></MemoryRouter></QueryClientProvider>);
      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      const url = new URL(String(fetchMock.mock.calls[0][0]), "https://test.local");
      expect(url.searchParams.get("limit")).toBe("10");
      client.clear();
    });
  }
});