import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminRecordList } from "@/components/admin/record-list";

const props = {
  title: "Members List",
  rows: [],
  columns: [{ key: "first_name", label: "First name" }],
  loading: false,
  search: "",
  onSearchChange: vi.fn(),
  onSearch: vi.fn(),
  onRefresh: vi.fn(),
  pagination: { page: 1, limit: 25, total: 0, pages: 1 },
  onPageChange: vi.fn(),
  onView: vi.fn(),
};

describe("AdminRecordList editor layout", () => {
  it("shows only the form while adding or editing a record", () => {
    render(<AdminRecordList {...props} editor={<div>Add or edit form</div>} />);
    expect(screen.getByText("Add or edit form")).toBeVisible();
    expect(screen.queryByRole("textbox", { name: "Search records" })).not.toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Members List" })).not.toBeInTheDocument();
  });

  it("shows the search and record list when the editor is closed", () => {
    render(<AdminRecordList {...props} />);
    expect(screen.getByRole("textbox", { name: "Search records" })).toBeVisible();
    expect(screen.getByRole("table")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Members List" })).toBeVisible();
  });
});
