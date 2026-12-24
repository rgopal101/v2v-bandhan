import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

const items = [{ id: 1, label: "Manage Menu", icon: "", to: null, children: [{ id: 2, label: "Primary Menu", icon: "", to: "/admin/p_menu", children: [] }] }, { id: 3, label: "Manage Users", icon: "", to: null, children: [{ id: 4, label: "User List", icon: "", to: "/admin/user_list", children: [] }] }];
const props = { items, pending: false, error: false, refreshing: false, onRefresh: vi.fn(), onExpand: vi.fn() };

describe("shared dynamic sidebar", () => {
  it("opens the active parent and keeps only one submenu open", () => {
    render(<MemoryRouter initialEntries={["/admin/p_menu"]}><AdminSidebar {...props}/></MemoryRouter>);
    expect(screen.getByRole("button", { name: "Manage Menu" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Primary Menu" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Manage Users" }));
    expect(screen.getByRole("button", { name: "Manage Menu" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Manage Users" })).toHaveAttribute("aria-expanded", "true");
  });
  it("allows expanding the icon strip rather than losing navigation", () => {
    const onExpand = vi.fn();
    render(<MemoryRouter><AdminSidebar {...props} collapsed onExpand={onExpand}/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Manage Users" }));
    expect(onExpand).toHaveBeenCalledOnce();
  });
});