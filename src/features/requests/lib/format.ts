import type { RequestSlot } from "./requests";

export const WEEKDAYS = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
] as const;

const MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
] as const;

// Dates and times are shown exactly as they were sent.
const formatRange = (start: string, end: string) =>
  start === end ? start || "-" : `${start || "-"} - ${end || "-"}`;

/** "14/5/2026", or "14/5/2026 - 1/6/2026" for more than one day. */
export const formatDates = ({ startDate, endDate }: RequestSlot) =>
  formatRange(startDate, endDate);

export const formatTimes = ({ startTime, endTime }: RequestSlot) =>
  formatRange(startTime, endTime);

/** "MON, TUE", or "" when the booking does not repeat by weekday. */
export const formatWeekdays = ({ weekdays = [] }: RequestSlot) =>
  weekdays.map((day) => WEEKDAYS[day]).join(", ");

/** 2026-10 -> ตุลาคม 2569. The design uses Buddhist years here (question 7). */
export function formatMonth(month: string) {
  const [year, index] = month.split("-").map(Number) as [number, number];
  return `${MONTHS[index - 1]} ${year + 543}`;
}
