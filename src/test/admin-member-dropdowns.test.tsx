import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import AdminMembersPage from "@/pages/admin/members";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function setup() {
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    const url = new URL(input);
    const data = url.pathname.endsWith("/filters") ? {
      gender: [{ id: 10, name: "Female" }], religion: [{ id: 20, name: "Religion choice" }], caste: [{ id: 30, name: "Community choice" }], marital_status: [{ id: 40, name: "Never married" }], profile_created_by: [{ id: 50, name: "Self" }],
    } : url.pathname.endsWith("/tags") ? [{ id: 60, name: "English" }] : url.pathname.endsWith("/countries") ? [{ id: 1, name: "Country A" }, { id: 2, name: "Country B" }] : url.searchParams.get("type") === "state" ? [{ id: 3, name: "State A" }, { id: 4, name: "State B" }] : url.searchParams.get("type") === "city" ? [{ id: 5, name: "City A" }] : [];
    return new Response(JSON.stringify({ success: true, data }));
  }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><AdminMembersPage mode="add"/></QueryClientProvider>);
  return client;
}

describe("member dropdown choices", () => {
  it("shows named public choices while keeping their stored IDs", async () => {
    const client = setup();
    await screen.findByRole("option", { name: "Never married" });
    fireEvent.change(screen.getByRole("combobox", { name: "Marital status" }), { target: { value: "40" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Mother tongue" }), { target: { value: "60" } });
    expect(screen.getByRole("combobox", { name: "Marital status" })).toHaveValue("40");
    expect(screen.getByRole("combobox", { name: "Mother tongue" })).toHaveValue("60");
    expect(screen.getByRole("option", { name: "Self" })).toHaveValue("50");
    client.clear();
  });

  it("clears dependent locations when country or state changes", async () => {
    const client = setup();
    await screen.findByRole("option", { name: "Country A" });
    expect(screen.getByRole("combobox", { name: "State" })).toBeDisabled();
    fireEvent.change(screen.getByRole("combobox", { name: "Country" }), { target: { value: "1" } });
    await screen.findByRole("option", { name: "State A" });
    fireEvent.change(screen.getByRole("combobox", { name: "State" }), { target: { value: "3" } });
    await screen.findByRole("option", { name: "City A" });
    fireEvent.change(screen.getByRole("combobox", { name: "City" }), { target: { value: "5" } });
    fireEvent.change(screen.getByRole("combobox", { name: "State" }), { target: { value: "4" } });
    expect(screen.getByRole("combobox", { name: "City" })).toHaveValue("");
    fireEvent.change(screen.getByRole("combobox", { name: "Country" }), { target: { value: "2" } });
    await waitFor(() => expect(screen.getByRole("combobox", { name: "State" })).toHaveValue(""));
    expect(screen.getByRole("combobox", { name: "City" })).toHaveValue("");
    client.clear();
  });
});