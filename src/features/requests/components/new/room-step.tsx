"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { earliestBookingDate, MIN_ADVANCE_DAYS } from "@/domain/booking-rules";
import { formatThaiDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import {
  entriesOf,
  PATTERNS,
  type Draft,
  type Entry,
  type Pattern,
} from "../../lib/draft";
import { SAMPLE_ROOMS, type Room } from "../../lib/sample-rooms";
import { BookingSlots } from "./booking-slots";
import { Panel } from "./panel";
import { RoomDetails } from "./room-details";
import { RoomList } from "./room-list";
import { SearchPanel } from "./search-panel";

export function RoomStep({
  draft,
  today,
  onChange,
}: {
  draft: Draft;
  today: string;
  onChange: (draft: Draft) => void;
}) {
  const { form, applied, booking } = draft;
  const [viewedId, setViewedId] = useState(booking?.roomId);
  const minDate = earliestBookingDate(today);

  const rooms = SAMPLE_ROOMS.filter(
    (room) =>
      (!applied.building || room.building === applied.building) &&
      room.capacity >= Number(applied.minCapacity) &&
      applied.equipment.every((item) => room.equipment.includes(item)),
  );
  const current = PATTERNS.find((item) => item.id === draft.pattern)!;
  const viewed = SAMPLE_ROOMS.find((room) => room.id === viewedId);

  const custom = draft.pattern === "custom";
  const selectedIds = entriesOf(draft).map((entry) => entry.roomId);

  const newEntry = (roomId: string): Entry => ({
    roomId,
    date: applied.date,
    endDate: applied.date,
    start: applied.start,
    end: applied.end,
  });

  function select(room: Room) {
    setViewedId(room.id);
    if (!custom) {
      onChange({
        ...draft,
        booking: booking ? { ...booking, roomId: room.id } : newEntry(room.id),
      });
    } else if (!selectedIds.includes(room.id)) {
      onChange({ ...draft, rows: [...draft.rows, newEntry(room.id)] });
    }
  }

  function unselect(room: Room) {
    onChange(
      custom
        ? { ...draft, rows: draft.rows.filter((row) => row.roomId !== room.id) }
        : { ...draft, booking: null },
    );
  }

  function changePattern(pattern: Pattern) {
    // Start the list from the room already chosen.
    const rows =
      pattern === "custom" && draft.rows.length === 0 && booking
        ? [booking]
        : draft.rows;
    onChange({ ...draft, pattern, rows });
  }

  function addRow() {
    const vacant = SAMPLE_ROOMS.filter((room) => room.status === "vacant");
    const room =
      vacant.find((item) => !selectedIds.includes(item.id)) ?? vacant[0]!;
    onChange({ ...draft, rows: [...draft.rows, newEntry(room.id)] });
  }

  return (
    <>
      <Panel title="เลือกรูปแบบการจอง">
        <div className="flex flex-wrap gap-2">
          {PATTERNS.map((pattern) => (
            <button
              key={pattern.id}
              type="button"
              aria-pressed={pattern.id === draft.pattern}
              onClick={() => changePattern(pattern.id)}
              className={cn(
                "h-11 rounded-sm border bg-background px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:h-9",
                pattern.id === draft.pattern &&
                  "border-primary bg-secondary text-primary",
              )}
            >
              {pattern.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {current.label}: {current.hint}
        </p>
      </Panel>

      <div className="flex gap-3 rounded-lg bg-secondary p-4 text-sm">
        <Info aria-hidden className="size-5 shrink-0 text-primary" />
        <div>
          <p className="font-semibold">
            ต้องจองล่วงหน้า {MIN_ADVANCE_DAYS} วันนับตามปฏิทิน
          </p>
          <p>
            วันนี้ {formatThaiDate(today)} • เลือกวันได้ตั้งแต่{" "}
            {formatThaiDate(minDate)} เป็นต้นไป
          </p>
        </div>
      </div>

      <SearchPanel
        value={form}
        today={today}
        minDate={minDate}
        onChange={(next) => onChange({ ...draft, form: next })}
        // A search moves a chosen room to the newly searched date and time.
        onSearch={() =>
          onChange({
            ...draft,
            applied: form,
            booking: booking && {
              ...booking,
              date: form.date,
              endDate:
                booking.endDate < form.date || draft.pattern === "single"
                  ? form.date
                  : booking.endDate,
              start: form.start,
              end: form.end,
            },
          })
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_388px]">
        <RoomList
          rooms={rooms}
          selectedIds={selectedIds}
          viewedId={viewedId}
          onView={(room) => setViewedId(room.id)}
          onToggle={(room) => {
            if (selectedIds.includes(room.id)) unselect(room);
            else select(room);
          }}
        />
        <RoomDetails
          room={viewed}
          selected={!!viewed && selectedIds.includes(viewed.id)}
          onSelect={select}
        />
      </div>

      <BookingSlots
        draft={draft}
        today={today}
        onChange={onChange}
        onAddRow={addRow}
      />
    </>
  );
}
