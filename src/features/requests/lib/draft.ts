import { z } from "zod";
import type { SessionUser } from "@/domain/auth";
import { slotError } from "@/domain/booking-rules";
import { addDays, weekdayIndex } from "@/lib/dates";
import { detailsSchema, emptyDetails } from "./details";
import { SAMPLE_ROOMS } from "./sample-rooms";

const filtersSchema = z.object({
  date: z.string(),
  start: z.string(),
  end: z.string(),
  minCapacity: z.string(),
  building: z.string(),
  equipment: z.array(z.string()),
});

export const PATTERNS = [
  {
    id: "single",
    label: "ภายใน 1 วัน",
    hint: "สามารถเลือกได้ 1 ห้อง / 1 วัน",
    description: "",
  },
  {
    id: "range",
    label: "ต่อเนื่องหลายวัน",
    hint: "สามารถเลือกได้ 1 ห้อง / หลายวันติดกัน",
    description: "การใช้ห้องและเวลาเหมือนกันทุกวัน",
  },
  {
    id: "weekly",
    label: "ประจำสัปดาห์",
    hint: "สามารถเลือกได้ 1 ห้อง / ซ้ำตามวันในสัปดาห์",
    description:
      "การจองห้องประจำสัปดาห์ เช่น ทุกวันอังคาร ตั้งแต่ 22/6/2026 - 13/7/2026 เวลา 16:00 - 17:00",
  },
  {
    id: "custom",
    label: "รูปแบบอื่น",
    hint: "สามารถเลือกได้หลายห้องและหลายช่วงเวลา",
    description:
      "การจองห้องรูปแบบอื่น สามารถจองได้หลายห้องและหลายเวลาพร้อมกันได้",
  },
] as const;

const entrySchema = z.object({
  roomId: z.string(),
  date: z.string(),
  /** Last day. Not used by the one-day pattern. */
  endDate: z.string(),
  start: z.string(),
  end: z.string(),
});

const draftSchema = z.object({
  /** Id of the person who wrote it, so no one else is shown it. */
  owner: z.string(),
  /** Step 2. */
  details: detailsSchema,
  step: z.number().int().min(0).max(2),
  /** What the search form shows. */
  form: filtersSchema,
  /** The filters of the last search, which the room list follows. */
  applied: filtersSchema,
  pattern: z.enum(["single", "range", "weekly", "custom"]),
  /** The one room of every pattern but "custom". */
  booking: entrySchema.nullable(),
  /** The rows of the "custom" pattern, kept apart so switching loses nothing. */
  rows: z.array(entrySchema),
  /** Days of the "weekly" pattern, Monday is 0. */
  weekdays: z.array(z.number().int().min(0).max(6)),
});

export type Filters = z.infer<typeof filtersSchema>;
export type Draft = z.infer<typeof draftSchema>;
export type Entry = z.infer<typeof entrySchema>;
export type Pattern = Draft["pattern"];

export function emptyDraft(date: string, user?: SessionUser): Draft {
  const filters = {
    date,
    start: "13:00",
    end: "16:00",
    minCapacity: "",
    building: "",
    equipment: [],
  };
  return {
    owner: user?.id ?? "",
    details: emptyDetails(user),
    step: 0,
    form: filters,
    applied: filters,
    pattern: "single",
    booking: null,
    rows: [],
    weekdays: [],
  };
}

// sessionStorage keeps the answers when the person leaves the form and comes
// back, or reloads. It holds personal data, so signing out clears it and only
// its owner gets it back.
const KEY = "new-request-draft";

export function loadDraft(owner: string): Draft | null {
  try {
    const stored = sessionStorage.getItem(KEY);
    const draft = stored ? draftSchema.parse(JSON.parse(stored)) : null;
    return draft?.owner === owner ? draft : null;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage can be full or blocked. The form still works without it.
  }
}

export const entriesOf = ({ pattern, booking, rows }: Draft) =>
  pattern === "custom" ? rows : booking ? [booking] : [];

/**
 * The dates that decide whether an entry fits the opening hours. A week covers
 * every weekday, so there is no need to look further.
 */
export function datesToCheck(entry: Entry, draft: Draft) {
  if (draft.pattern === "single") return [entry.date];
  return Array.from({ length: 7 }, (_, i) => addDays(entry.date, i)).filter(
    (date) =>
      date <= entry.endDate &&
      (draft.pattern !== "weekly" ||
        draft.weekdays.includes(weekdayIndex(date))),
  );
}

const lastDay = (entry: Entry, pattern: Pattern) =>
  pattern === "single" ? entry.date : entry.endDate;

const overlaps = (a: Entry, b: Entry) =>
  a.roomId === b.roomId &&
  a.date <= b.endDate &&
  b.date <= a.endDate &&
  a.start < b.end &&
  b.start < a.end;

/** Why one entry cannot be booked, or null when it can. */
export function entryError(
  index: number,
  draft: Draft,
  today: string,
): string | null {
  const entries = entriesOf(draft);
  const entry = entries[index];
  if (!entry) return "กรุณาเลือกห้อง";
  if (
    SAMPLE_ROOMS.find((room) => room.id === entry.roomId)?.status !== "vacant"
  )
    return "ห้องที่เลือกไม่ตรงตามเงื่อนไขหรือไม่พร้อมใช้งาน กรุณาเลือกห้องอื่น";
  if (!entry.date || !lastDay(entry, draft.pattern))
    return "กรุณาเลือกวันที่ใช้งาน";
  if (lastDay(entry, draft.pattern) < entry.date)
    return "วันที่สิ้นสุดต้องไม่อยู่ก่อนวันที่เริ่ม";
  if (draft.pattern === "weekly" && draft.weekdays.length === 0)
    return "กรุณาเลือกวันในสัปดาห์";

  const dates = datesToCheck(entry, draft);
  if (dates.length === 0) return "ไม่มีวันที่เลือกไว้อยู่ในช่วงวันที่นี้";
  // The first day carries the 14-day rule; the later ones only the hours.
  for (const date of [entry.date, ...dates]) {
    const error = slotError(
      { date, start: entry.start, end: entry.end },
      today,
    );
    if (error) return error;
  }
  const clashes = entries.some(
    (other, i) => i !== index && overlaps(entry, other),
  );
  return clashes ? "มีรายการจองห้องเดียวกันในช่วงเวลาที่ซ้อนกัน" : null;
}

/** Why step 1 is not complete, or null when it is. */
export function roomStepError(draft: Draft, today: string) {
  const count = Math.max(entriesOf(draft).length, 1);
  for (let index = 0; index < count; index++) {
    const error = entryError(index, draft, today);
    if (error) return error;
  }
  return null;
}
