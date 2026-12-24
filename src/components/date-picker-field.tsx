"use client";

import { useId, useRef } from "react";
import { Calendar } from "lucide-react";
import { formatThaiDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

type DatePickerFieldProps = {
  label: string;
  /** ISO date, or "" for none. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  invalid?: boolean;
  labelClassName?: string;
};

// A date shown in Thai ("26 ตุลาคม 2569") that opens the browser's date picker.
export function DatePickerField({
  label,
  value,
  onChange,
  min,
  invalid,
  labelClassName,
}: DatePickerFieldProps) {
  const id = useId();
  const picker = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className={cn("block text-sm leading-6 font-medium", labelClassName)}
      >
        {label}
      </label>
      <div className="relative">
        <button
          id={id}
          type="button"
          onClick={() => picker.current?.showPicker()}
          className={cn(
            "flex h-11 w-full items-center justify-between gap-2 rounded-[11px] border border-input bg-card px-3 text-left text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:text-sm",
            invalid && "border-primary",
          )}
        >
          {value ? formatThaiDate(value) : "เลือกวันที่"}
          <Calendar aria-hidden className="size-4 shrink-0 text-primary" />
        </button>
        <input
          ref={picker}
          type="date"
          tabIndex={-1}
          aria-hidden
          value={value}
          min={min}
          onChange={(event) => onChange(event.target.value)}
          className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
        />
      </div>
    </div>
  );
}
