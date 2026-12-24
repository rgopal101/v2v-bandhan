import { useEffect, useRef } from "react";
import type { InputHTMLAttributes } from "react";
import flatpickr from "flatpickr";
import type { Instance } from "flatpickr/dist/types/instance";
import { CalendarDays, Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";
import "flatpickr/dist/flatpickr.css";

export type PickerType = "date" | "time" | "datetime-local";

type FlatpickrInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange"> & {
  value?: unknown;
  onChange: (value: string) => void;
  pickerType?: PickerType;
};

export function normalizePickerValue(value: unknown, pickerType: PickerType) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (pickerType === "date") return raw.match(/^\d{4}-\d{2}-\d{2}/)?.[0] ?? raw;
  if (pickerType === "time") return raw.match(/(?:^|[T\s])(\d{2}:\d{2})/)?.[1] ?? raw;
  const dateTime = raw.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2})/);
  return dateTime ? `${dateTime[1]}T${dateTime[2]}` : raw;
}

export function FlatpickrInput({ value, onChange, pickerType = "date", className, placeholder, ...inputProps }: FlatpickrInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<Instance | null>(null);
  const onChangeRef = useRef(onChange);
  const valueRef = useRef(value);
  onChangeRef.current = onChange;
  valueRef.current = value;

  useEffect(() => {
    if (!inputRef.current) return;
    const dateFormat = pickerType === "date" ? "Y-m-d" : pickerType === "time" ? "H:i" : "Y-m-d\\TH:i";
    const picker = flatpickr(inputRef.current, {
      allowInput: true,
      clickOpens: true,
      dateFormat,
      defaultDate: normalizePickerValue(valueRef.current, pickerType),
      disableMobile: true,
      enableTime: pickerType !== "date",
      noCalendar: pickerType === "time",
      time_24hr: true,
      onChange: (_dates, savedValue) => onChangeRef.current(savedValue),
      onReady: (_dates, _value, instance) => {
        if (inputRef.current?.closest(".admin-theme")) instance.calendarContainer?.classList.add("admin-theme");
      },
    });
    pickerRef.current = picker;
    picker.input.setAttribute("aria-haspopup", "dialog");
    const reposition = () => {
      if (picker.isOpen) {
        picker.close();
        picker.open();
      }
    };
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("resize", reposition);
      picker.destroy();
      pickerRef.current = null;
    };
  }, [pickerType]);

  useEffect(() => {
    const picker = pickerRef.current;
    if (!picker) return;
    const nextValue = normalizePickerValue(value, pickerType);
    if (normalizePickerValue(picker.input.value, pickerType) !== nextValue) {
      if (nextValue) picker.setDate(nextValue, false);
      else picker.clear(false);
    }
  }, [pickerType, value]);

  const Icon = pickerType === "date" ? CalendarDays : Clock3;
  return <div className="relative">
    <input
      {...inputProps}
      ref={inputRef}
      type="text"
      defaultValue={normalizePickerValue(value, pickerType)}
      placeholder={placeholder ?? (pickerType === "date" ? "YYYY-MM-DD" : pickerType === "time" ? "HH:MM" : "YYYY-MM-DDTHH:MM")}
      autoComplete={inputProps.autoComplete ?? "off"}
      className={cn("pr-10", className)}
    />
    <Icon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
  </div>;
}
