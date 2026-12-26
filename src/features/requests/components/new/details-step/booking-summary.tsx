import { Info } from "lucide-react";
import { formatThaiDate, WEEKDAY_LABELS } from "@/lib/dates";
import {
  entriesOf,
  PATTERNS,
  type Draft,
  type Entry,
} from "../../../lib/draft";
import { SAMPLE_ROOMS } from "../../../lib/sample-rooms";

/** The day or days of one entry, as text. */
export function entryDays(entry: Entry, { pattern, weekdays }: Draft) {
  const first = formatThaiDate(entry.date);
  if (pattern === "single" || entry.endDate === entry.date) return first;
  const range = `${first} – ${formatThaiDate(entry.endDate)}`;
  if (pattern !== "weekly") return range;
  const days = [...weekdays].sort().map((day) => WEEKDAY_LABELS[day]);
  return `${range} (ทุกวัน${days.join(", ")})`;
}

/** What step 1 chose, so the person need not go back to check. */
export function BookingSummary({
  draft,
  fullForm,
}: {
  draft: Draft;
  fullForm: boolean;
}) {
  const { pattern, details } = draft;
  const label = PATTERNS.find((item) => item.id === pattern)!.label;
  const attendees = details.attendees
    ? `ผู้เข้าร่วม${fullForm ? "สูงสุด" : ""} ${details.attendees} คน`
    : null;

  return (
    <div className="flex gap-3 rounded-lg bg-secondary p-4 text-sm">
      <Info aria-hidden className="size-5 shrink-0 text-primary" />
      <ul className="min-w-0 space-y-2">
        {entriesOf(draft).map((entry, index) => {
          const room = SAMPLE_ROOMS.find((item) => item.id === entry.roomId);
          if (!room) return null;
          return (
            <li key={index}>
              <p className="font-semibold">
                รายการจอง: {room.name} • {entryDays(entry, draft)}
              </p>
              <p>
                {[
                  label,
                  `${entry.start}–${entry.end} น.`,
                  `${room.building} ชั้น ${room.floor}`,
                  attendees,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
