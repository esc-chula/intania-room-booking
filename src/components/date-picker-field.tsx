"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  addMonths,
  dayOfMonth,
  formatThaiDate,
  formatThaiMonth,
  monthGrid,
  todayInBangkok,
  WEEKDAY_SHORT_LABELS,
} from "@/lib/dates";
import { cn } from "@/lib/utils";

type DatePickerFieldProps = {
  label: string;
  /** ISO date, or "" for none. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  invalid?: boolean;
  labelClassName?: string;
  className?: string;
};

const ARROW_STEPS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: -7,
  ArrowDown: 7,
};

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  const step = ARROW_STEPS[event.key];
  if (!step) return;
  const days = [...event.currentTarget.querySelectorAll("button")];
  const next = days[days.indexOf(event.target as HTMLButtonElement) + step];
  event.preventDefault();
  if (next && !next.disabled) next.focus();
}

const navClass =
  "grid size-9 place-items-center rounded-sm border outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-40";

// A date shown in Thai ("26 ตุลาคม 2569") with a calendar in the ESC style.
export function DatePickerField({
  label,
  value,
  onChange,
  min,
  invalid,
  labelClassName,
  className,
}: DatePickerFieldProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  /** A day in the month on show. */
  const [month, setMonth] = useState("");
  const today = todayInBangkok();
  const shown = month || value || (min ?? today);
  const inMonth = (date: string) => date.slice(0, 7) === shown.slice(0, 7);

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={cn("text-sm leading-6 font-medium", labelClassName)}
      >
        {label}
      </label>
      <Popover
        open={open}
        onOpenChange={(next) => {
          // Open on the chosen date, not on where the last visit ended.
          if (next) setMonth("");
          setOpen(next);
        }}
      >
        <PopoverTrigger
          id={id}
          type="button"
          className={cn(
            "group flex h-11.5 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-sm border border-field-border bg-card px-3 text-left text-base outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary data-[state=open]:ring-offset-2",
            invalid && "border-primary",
            className,
          )}
        >
          {value ? formatThaiDate(value) : "เลือกวันที่"}
          <Calendar aria-hidden className="size-4 shrink-0 text-primary" />
        </PopoverTrigger>
        <PopoverContent
          sideOffset={6}
          aria-label={label}
          className={cn(
            "w-72 space-y-2",
            "[&_button:not(:disabled)]:cursor-pointer [&_label[for]]:cursor-pointer",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="เดือนก่อนหน้า"
              disabled={!!min && shown.slice(0, 7) <= min.slice(0, 7)}
              onClick={() => setMonth(addMonths(shown, -1))}
              className={navClass}
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <p aria-live="polite" className="text-sm font-semibold">
              {formatThaiMonth(shown)}
            </p>
            <button
              type="button"
              aria-label="เดือนถัดไป"
              onClick={() => setMonth(addMonths(shown, 1))}
              className={navClass}
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
          <div
            aria-hidden
            className="grid grid-cols-7 text-center text-xs text-muted-foreground"
          >
            {WEEKDAY_SHORT_LABELS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-y-1" onKeyDown={moveFocus}>
            {monthGrid(shown).map((date) => (
              <button
                key={date}
                type="button"
                aria-label={formatThaiDate(date)}
                aria-pressed={date === value}
                aria-current={date === today ? "date" : undefined}
                disabled={!!min && date < min}
                onClick={() => {
                  onChange(date);
                  setOpen(false);
                }}
                className={cn(
                  "mx-auto grid size-9 place-items-center rounded-sm text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-30",
                  !inMonth(date) && "text-muted-foreground",
                  date === today && "border",
                  date === value &&
                    "bg-primary text-primary-foreground hover:bg-primary",
                )}
              >
                {dayOfMonth(date)}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
