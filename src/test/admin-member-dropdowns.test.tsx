import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import AdminMembersPage from "@/pages/admin/members";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

function setup() {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  HTMLElement.prototype.scrollIntoView = vi.fn();
  Object.defineProperty(HTMLElement.prototype, "innerText", { configurable: true, get() { return this.textContent; } });
  vi.stubGlobal("fetch", vi.fn(async (input: string) => {
    const url = new URL(input);
    const data = url.pathname.endsWith("/filters") ? {
      gender: [{ id: 10, name: "Female" }], religion: [{ id: 20, name: "Religion choice" }], caste: [{ id: 30, name: "Community choice" }], marital_status: [{ id: 40, name: "Never married" }], profile_created_by: [{ id: 50, name: "Self" }],
    } : url.pathname.endsWith("/tags") ? [{ id: 60, name: "English" }] : url.pathname.endsWith("/countries") ? [{ id: 1, name: "Country A" }, { id: 2, name: "Country B" }] : url.searchParams.get("type") === "state" ? [{ id: 3, name: "State A" }, { id: 4, name: "State B" }] : url.searchParams.get("type") === "city" ? [{ id: 5, name: "City A" }] : [];
    return new Response(JSON.stringify({ success: true, data }));
  }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter><AdminMembersPage mode="add"/></MemoryRouter></QueryClientProvider>);
  return client;
}

async function choose(label: string, name: string) {
  fireEvent.click(screen.getByRole("combobox", { name: label }));
  const search = await screen.findByPlaceholderText("Type to search…");
  fireEvent.change(search, { target: { value: name } });
  fireEvent.click(await screen.findByText(name, { exact: true }));
  await waitFor(() => expect(screen.queryByPlaceholderText("Type to search…")).not.toBeInTheDocument());
}

describe("member dropdown choices", () => {
  it("does not ask for a generated record ID or User ID on Add Member", () => {
    const client = setup();
    expect(screen.queryByRole("spinbutton", {name:/^User ID$/})).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^User ID/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^ID\s*\*/)).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", {name:/^First name$/})).toBeVisible();
    client.clear();
  });
  it("searches named public choices and retains selection", async () => {
    const client = setup();
    fireEvent.click(screen.getByRole("tab", {name:"Religion & Community"}));
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Marital status" })).not.toBeDisabled());
    await choose("Marital status", "Never married");
    await choose("Mother tongue", "English");
    expect(screen.getByRole("combobox", { name: "Marital status" })).toHaveTextContent("Never married");
    expect(screen.getByRole("combobox", { name: "Mother tongue" })).toHaveTextContent("English");
    client.clear();
  });
  it("clears dependent locations when country or state changes", async () => {
    const client = setup();
    fireEvent.click(screen.getByRole("tab", {name:"Address"}));
    fireEvent.click(screen.getByRole("radio", {name:"NRI / Out of Country"}));
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Permanent country" })).not.toBeDisabled());
    expect(screen.getByRole("combobox", { name: "Permanent state" })).toBeDisabled();
    await choose("Permanent country", "Country A");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Permanent state" })).not.toBeDisabled());
    await choose("Permanent state", "State A");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Permanent city" })).not.toBeDisabled());
    await choose("Permanent city", "City A");
    await choose("Permanent country", "Country B");
    await waitFor(() => expect(screen.getByRole("combobox", { name: "Permanent state" })).toHaveTextContent("Select permanent state"));
    expect(screen.getByRole("combobox", { name: "Permanent city" })).toHaveTextContent("Select state first");
    client.clear();
  });
});
