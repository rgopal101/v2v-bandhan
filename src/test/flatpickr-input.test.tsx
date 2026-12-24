import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { FlatpickrInput, normalizePickerValue, type PickerType } from "@/components/ui/flatpickr-input";

const picker = vi.hoisted(() => ({
  options: undefined as Record<string, unknown> | undefined,
  setDate: vi.fn(),
  clear: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock("flatpickr", () => ({
  default: vi.fn((input: HTMLInputElement, options: Record<string, unknown>) => {
    picker.options = options;
    return { input, setDate: picker.setDate, clear: picker.clear, destroy: picker.destroy };
  }),
}));

describe("FlatpickrInput", () => {
  beforeEach(() => {
    picker.options = undefined;
    picker.setDate.mockClear();
    picker.destroy.mockClear();
  });

  it.each([
    ["date", "Y-m-d", false, false, "2026-12-24"],
    ["time", "H:i", true, true, "06:30"],
    ["datetime-local", "Y-m-d\\TH:i", true, false, "2026-12-24T06:30"],
  ] as const)("configures and reports %s values without changing their saved format", (pickerType, dateFormat, enableTime, noCalendar, savedValue) => {
    const onChange = vi.fn();
    render(<FlatpickrInput aria-label="Test picker" value="" onChange={onChange} pickerType={pickerType} />);
    const input = screen.getByLabelText("Test picker");
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("aria-haspopup", "dialog");
    expect(picker.options).toMatchObject({ dateFormat, enableTime, noCalendar, disableMobile: true, allowInput: true });
    const change = picker.options?.onChange as (dates: Date[], value: string) => void;
    act(() => change([], savedValue));
    expect(onChange).toHaveBeenCalledWith(savedValue);
  });

  it("normalizes database date-time values for editing", () => {
    expect(normalizePickerValue("2026-12-24 06:30:45", "datetime-local")).toBe("2026-12-24T06:30");
    expect(normalizePickerValue("2026-12-24T06:30:00.000Z", "date")).toBe("2026-12-24");
    expect(normalizePickerValue("06:30:00", "time" satisfies PickerType)).toBe("06:30");
  });
});
