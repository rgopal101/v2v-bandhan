import { fireEvent, render, screen } from "@testing-library/react";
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
  pagination: { page: 1, limit: 10, total: 0, pages: 1 },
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

  it("shows ten entries with working numbered and next-page controls", () => {
    const onPageChange = vi.fn();
    render(<AdminRecordList {...props} rows={Array.from({ length: 10 }, (_, i) => ({ id: i + 1, first_name: `Member ${i + 1}` }))} pagination={{ page: 1, limit: 10, total: 23, pages: 3 }} onPageChange={onPageChange} />);
    expect(screen.getAllByRole("row")).toHaveLength(11);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1 to 10 of 23 entries");
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Page 1" })).toHaveAttribute("aria-current", "page");
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange.mock.calls).toEqual([[2], [3]]);
  });

  it("shows the last page range and disables next on the final page", () => {
    render(<AdminRecordList {...props} rows={[{ id: 21 }, { id: 22 }, { id: 23 }]} pagination={{ page: 3, limit: 10, total: 23, pages: 3 }} />);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 21 to 23 of 23 entries");
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });

  it("shows zero entries for an empty list", () => {
    render(<AdminRecordList {...props} />);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 0 to 0 of 0 entries");
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
  });
});
