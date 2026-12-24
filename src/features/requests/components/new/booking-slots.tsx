"use client";

import { Info, Plus, Trash2 } from "lucide-react";
import { DatePickerField } from "@/components/date-picker-field";
import { Button } from "@/components/ui/button";
import { earliestBookingDate } from "@/domain/booking-rules";
import { isWeekend, WEEKDAY_LABELS, WEEKDAY_SHORT_LABELS } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  datesToCheck,
  entriesOf,
  entryError,
  PATTERNS,
  type Draft,
  type Entry,
} from "../../lib/draft";
import { SAMPLE_ROOMS } from "../../lib/sample-rooms";
import { Panel } from "./panel";
import { SelectField, TimeFields } from "./time-fields";

/** The chosen room and time, laid out for the booking pattern. */
export function BookingSlots({
  draft,
  today,
  onChange,
  onAddRow,
}: {
  draft: Draft;
  today: string;
  onChange: (draft: Draft) => void;
  onAddRow: () => void;
}) {
  const { pattern } = draft;
  const info = PATTERNS.find((item) => item.id === pattern)!;
  const entries = entriesOf(draft);
  const errors = entries.map((_, index) => entryError(index, draft, today));
  const custom = pattern === "custom";

  function update(index: number, changes: Partial<Entry>) {
    const next = { ...entries[index]!, ...changes };
    // Moving the first day past the last one takes the last day along.
    if (changes.date && next.endDate < next.date) next.endDate = next.date;
    onChange(
      custom
        ? {
            ...draft,
            rows: draft.rows.map((row, i) => (i === index ? next : row)),
          }
        : { ...draft, booking: next },
    );
  }

  const toggleDay = (day: number) =>
    onChange({
      ...draft,
      weekdays: draft.weekdays.includes(day)
        ? draft.weekdays.filter((item) => item !== day)
        : [...draft.weekdays, day].sort(),
    });

  return (
    <Panel
      title="ห้องและเวลาที่เลือก"
      description={info.description || `${entries.length} ห้อง • ${info.label}`}
      className="space-y-5 [&_h2+p]:mt-1.5"
    >
      {pattern === "weekly" ? (
        <div className="space-y-2" role="group" aria-label="วันที่ใช้งาน">
          <p className="text-base font-semibold">วันที่ใช้งาน</p>
          <div className="flex flex-wrap gap-2">
            {WEEKDAY_SHORT_LABELS.map((label, day) => {
              const active = draft.weekdays.includes(day);
              return (
                <button
                  key={label}
                  type="button"
                  aria-label={WEEKDAY_LABELS[day]}
                  aria-pressed={active}
                  onClick={() => toggleDay(day)}
                  className={cn(
                    "h-11 min-w-11 rounded-sm border px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:h-9 lg:min-w-9",
                    active && "border-primary bg-secondary text-primary",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        {custom ? <p className="text-base font-semibold">รายการ</p> : null}
        <div className="space-y-3">
          {entries.length === 0 ? (
            <p className="text-sm text-muted-foreground">ยังไม่ได้เลือกห้อง</p>
          ) : (
            entries.map((entry, index) => {
              const invalid = errors[index] !== null;
              // Rows under the first read as a table on desktop, without labels.
              const labelClassName = index > 0 ? "lg:sr-only" : undefined;
              // Offer the longest day of the booking; the error covers the others.
              const dates = datesToCheck(entry, draft);
              const date = dates.find((day) => !isWeekend(day)) ?? entry.date;
              return (
                <div
                  // Rows have no identity of their own; the fields are controlled.
                  key={index}
                  className={cn(
                    "grid gap-4 md:grid-cols-2 lg:gap-x-5",
                    pattern === "single"
                      ? "lg:grid-cols-4"
                      : custom
                        ? "rounded-lg border p-3 lg:grid-cols-[repeat(5,minmax(0,1fr))_auto] lg:items-end lg:border-0 lg:p-0"
                        : "lg:grid-cols-5",
                  )}
                >
                  <SelectField
                    label="ห้อง"
                    labelClassName={labelClassName}
                    aria-invalid={invalid}
                    className="pr-6"
                    value={entry.roomId}
                    onValueChange={(roomId) => update(index, { roomId })}
                    options={SAMPLE_ROOMS.map((room) => ({
                      value: room.id,
                      label: room.name,
                    }))}
                  />
                  <DatePickerField
                    label={
                      pattern === "single"
                        ? "วันที่ใช้งาน"
                        : "วันที่เริ่มใช้งาน"
                    }
                    labelClassName={labelClassName}
                    invalid={invalid}
                    className="text-base"
                    value={entry.date}
                    min={earliestBookingDate(today)}
                    onChange={(value) => update(index, { date: value })}
                  />
                  {pattern !== "single" ? (
                    <DatePickerField
                      label="วันที่สิ้นสุดใช้งาน"
                      labelClassName={labelClassName}
                      invalid={invalid}
                      className="text-base"
                      value={entry.endDate}
                      min={entry.date}
                      onChange={(value) => update(index, { endDate: value })}
                    />
                  ) : null}
                  <TimeFields
                    value={{ date, start: entry.start, end: entry.end }}
                    invalid={invalid}
                    labelClassName={labelClassName}
                    className="pr-6"
                    onChange={({ start, end }) =>
                      update(index, {
                        ...(start && { start }),
                        ...(end && { end }),
                      })
                    }
                  />
                  {custom ? (
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`ลบรายการที่ ${index + 1}`}
                      // A block of its own, as tall as the fields beside it.
                      className="size-11.5 justify-self-end rounded-sm border-field-border bg-card shadow-none lg:size-11.5 dark:border-field-border dark:bg-card"
                      onClick={() =>
                        onChange({
                          ...draft,
                          rows: draft.rows.filter((_, i) => i !== index),
                        })
                      }
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  ) : null}
                </div>
              );
            })
          )}

          {[...new Set(errors.filter((error) => error !== null))].map(
            (error) => (
              <p
                key={error}
                role="alert"
                className="flex items-center gap-3 rounded-lg bg-secondary p-4 text-sm font-semibold"
              >
                <Info aria-hidden className="size-5 shrink-0 text-primary" />
                {error}
              </p>
            ),
          )}

          {custom ? (
            <div className="flex justify-end">
              <Button
                variant="outline"
                className="h-11.5 w-34 gap-3 rounded-sm bg-card shadow-none lg:h-11.5 dark:border-border dark:bg-card"
                onClick={onAddRow}
              >
                <Plus aria-hidden className="text-primary" />
                เพิ่มรายการ
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </Panel>
  );
}
