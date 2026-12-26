"use client";

import { ChevronDown, Search } from "lucide-react";
import { CheckboxList } from "@/components/checkbox-list";
import { DatePickerField } from "@/components/date-picker-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { slotError } from "@/domain/booking-rules";
import { addDays, formatThaiShortDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Filters } from "../../../lib/draft";
import { BUILDINGS, EQUIPMENT } from "../../../lib/sample-rooms";
import { Panel } from "../panel";
import { SelectField, TimeFields } from "./time-fields";

export function SearchPanel({
  value,
  today,
  minDate,
  onChange,
  onSearch,
}: {
  value: Filters;
  today: string;
  minDate: string;
  onChange: (value: Filters) => void;
  onSearch: () => void;
}) {
  const set = (changes: Partial<Filters>) => onChange({ ...value, ...changes });
  const error = slotError(value, today);

  return (
    <Panel
      title="ค้นหาห้องว่าง"
      description="ปรับตัวกรองเพื่อค้นหาห้องที่เหมาะกับกิจกรรมของคุณ"
    >
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!error) onSearch();
        }}
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <DatePickerField
            label="วันที่ใช้งาน"
            value={value.date}
            min={minDate}
            onChange={(date) => set({ date })}
          />
          <TimeFields value={value} onChange={set} />
          <label className="flex flex-col gap-2 text-sm leading-6 font-medium">
            ความจุขั้นต่ำ
            <Input
              type="number"
              inputMode="numeric"
              min={1}
              value={value.minCapacity}
              onChange={(event) => set({ minCapacity: event.target.value })}
              // 16px on phones, or iOS zooms the page on focus.
              className={cn(
                "group flex h-11.5 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-sm border border-field-border bg-card px-3 text-left text-sm outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary data-[state=open]:ring-offset-2",
                "text-base font-normal lg:h-11.5 lg:text-sm",
              )}
            />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
          <SelectField
            label="ตึก/สถานที่"
            // Radix keeps "" for "nothing chosen", so "all" stands in for it.
            value={value.building || "all"}
            onValueChange={(building) =>
              set({ building: building === "all" ? "" : building })
            }
            options={[
              { value: "all", label: "ทุกอาคาร" },
              ...BUILDINGS.map((item) => ({ value: item, label: item })),
            ]}
          />
          <div className="space-y-2">
            <p className="text-sm leading-6 font-medium">อุปกรณ์</p>
            <Popover>
              <PopoverTrigger
                aria-label="อุปกรณ์"
                className="group flex h-11.5 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-sm border border-field-border bg-card px-3 text-left text-sm outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary data-[state=open]:ring-offset-2"
              >
                <span className="truncate">
                  {value.equipment.join(", ") || "ไม่ระบุ"}
                </span>
                <ChevronDown
                  aria-hidden
                  className="size-4 shrink-0 opacity-50 transition-transform group-data-[state=open]:rotate-180"
                />
              </PopoverTrigger>
              <PopoverContent
                sideOffset={6}
                className={cn(
                  "w-64",
                  "[&_button:not(:disabled)]:cursor-pointer [&_label[for]]:cursor-pointer",
                )}
              >
                <CheckboxList
                  options={EQUIPMENT.map((item) => ({
                    value: item,
                    label: item,
                  }))}
                  value={value.equipment}
                  onChange={(equipment) => set({ equipment })}
                />
              </PopoverContent>
            </Popover>
          </div>
          <Button
            type="submit"
            disabled={!!error}
            className="md:col-span-2 lg:col-span-1 lg:h-11.5"
          >
            <Search aria-hidden />
            ค้นหาห้องว่าง
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-sm text-status-rejected-foreground">
            {error}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            เลือกเวลาเป็นช่วงครึ่งชั่วโมง • วันที่ {formatThaiShortDate(today)}{" "}
            – {formatThaiShortDate(addDays(minDate, -1))} ไม่สามารถจองห้องได้
          </p>
        )}
      </form>
    </Panel>
  );
}
