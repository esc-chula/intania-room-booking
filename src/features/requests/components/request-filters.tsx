"use client";

import { useId, type ComponentProps } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { SearchInput } from "@/components/search-input";
import { StatusFilterChip } from "@/components/status-filter-chip";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  BOOKING_TYPE_LABELS,
  BOOKING_TYPES,
  type RequesterStatus,
} from "@/domain/booking";
import { cn } from "@/lib/utils";
import { formatMonth } from "../lib/format";
import { BUTTON_STATES, CHIP_STATES, SURFACE_STATES } from "../lib/interaction";
import type { RequestPage, RequestQuery, RequestSort } from "../lib/requests";

const STATUSES: RequesterStatus[] = ["pending", "approved", "cancelled"];

export const SORT_LABELS: Record<RequestSort, string> = {
  newest: "วันที่ยื่นคำขอล่าสุด",
  oldest: "วันที่ยื่นคำขอเก่าสุด",
};

type RequestFiltersProps = {
  query: RequestQuery;
  onChange: (update: Partial<RequestQuery>) => void;
  /** Undefined until the first answer. */
  counts?: RequestPage["counts"];
  months: string[];
};

// The filter card of the request history design. A phone keeps the status chips
// and search in view and opens the rest in a bottom sheet.
export function RequestFilters({
  query,
  onChange,
  counts,
  months,
}: RequestFiltersProps) {
  const selects = { query, onChange, months };

  function toggleStatus(status: RequesterStatus) {
    onChange({
      statuses: query.statuses.includes(status)
        ? query.statuses.filter((item) => item !== status)
        : [...query.statuses, status],
    });
  }

  return (
    <section
      aria-label="ตัวกรองคำขอ"
      className="space-y-4 md:space-y-5 md:rounded-[10px] md:border md:bg-card md:p-6"
    >
      <div role="group" aria-label="สถานะ" className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <StatusFilterChip
            key={status}
            status={status}
            count={counts?.[status]}
            selected={query.statuses.includes(status)}
            onClick={() => toggleStatus(status)}
            className={cn("h-11 lg:h-8", CHIP_STATES)}
          />
        ))}
      </div>
      <div className="flex items-end gap-2 md:grid md:grid-cols-3 md:gap-5">
        <label className="min-w-0 flex-1 space-y-2">
          <span className="block text-sm font-medium">ค้นหาคำขอ</span>
          <SearchInput
            aria-label="ค้นหาคำขอ"
            placeholder="เลขคำขอ / ชื่อกิจกรรม / ห้อง"
            value={query.search}
            onChange={(event) => onChange({ search: event.target.value })}
          />
        </label>
        <div className="hidden md:block">
          <MonthSelect {...selects} />
        </div>
        <div className="hidden md:block">
          <TypeSelect {...selects} />
        </div>
        <div className="md:hidden">
          <FilterSheet {...selects} />
        </div>
      </div>
      <div className="hidden w-56 md:block">
        <SortSelect {...selects} />
      </div>
    </section>
  );
}

type SelectProps = Pick<RequestFiltersProps, "query" | "onChange" | "months">;

function MonthSelect({ query, onChange, months }: SelectProps) {
  return (
    <FilterSelect
      label="เดือนที่ใช้งาน"
      value={query.month}
      onChange={(event) => onChange({ month: event.target.value })}
    >
      <option value="">ทุกเดือน</option>
      {months.map((month) => (
        <option key={month} value={month}>
          {formatMonth(month)}
        </option>
      ))}
    </FilterSelect>
  );
}

function TypeSelect({ query, onChange }: SelectProps) {
  return (
    <FilterSelect
      label="ประเภทคำขอ"
      value={query.type}
      onChange={(event) =>
        onChange({ type: event.target.value as RequestQuery["type"] })
      }
    >
      <option value="">การจองห้องทั้งหมด</option>
      {BOOKING_TYPES.map((type) => (
        <option key={type} value={type}>
          {BOOKING_TYPE_LABELS[type]}
        </option>
      ))}
    </FilterSelect>
  );
}

function SortSelect({ query, onChange }: SelectProps) {
  return (
    <FilterSelect
      label="เรียงตาม"
      value={query.sort}
      onChange={(event) =>
        onChange({ sort: event.target.value as RequestSort })
      }
    >
      {Object.entries(SORT_LABELS).map(([value, label]) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </FilterSelect>
  );
}

// A native select: it scales with the desktop canvas (ADR 0003), which a
// popover in a portal does not, and phones open their own picker.
function FilterSelect({
  label,
  children,
  ...props
}: ComponentProps<"select"> & { label: string }) {
  const id = useId();
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          className={cn(
            "h-11 w-full min-w-0 appearance-none truncate rounded-[11px] border border-input bg-card pr-10 pl-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:h-10 lg:text-sm",
            SURFACE_STATES,
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
        />
      </div>
    </div>
  );
}

function FilterSheet(props: SelectProps) {
  const { query, onChange } = props;
  const activeCount = [query.month, query.type].filter(Boolean).length;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className={cn("bg-card", BUTTON_STATES)}>
          <SlidersHorizontal aria-hidden />
          ตัวกรอง
          {activeCount > 0 ? (
            <span className="grid size-5 place-items-center rounded-full bg-primary text-xs text-primary-foreground">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </DialogTrigger>
      <DialogContent className="top-auto bottom-0 left-0 max-h-[90dvh] w-full max-w-none translate-x-0 translate-y-0 rounded-t-2xl rounded-b-none [&>button]:cursor-pointer [&>button]:transition [&>button]:duration-150 [&>button]:active:bg-accent motion-reduce:[&>button]:transition-none">
        <DialogHeader className="space-y-1 px-4 pt-4 pb-3">
          <DialogTitle className="text-xl">ตัวกรอง</DialogTitle>
          <DialogDescription>
            เลือกเดือน ประเภทคำขอ และการเรียงลำดับ
          </DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-5 px-4 py-4">
          <MonthSelect {...props} />
          <TypeSelect {...props} />
          <SortSelect {...props} />
        </DialogBody>
        <DialogFooter className="px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <Button
            variant="outline"
            className={BUTTON_STATES}
            disabled={activeCount === 0}
            onClick={() => onChange({ month: "", type: "" })}
          >
            ล้างตัวกรอง
          </Button>
          <DialogClose asChild>
            <Button className={BUTTON_STATES}>ดูผลลัพธ์</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
