import type { RequestSlot } from "./requests";

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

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

/** 2026-05-14 -> 14/05/2026 */
const formatDate = (iso: string) => iso.split("-").reverse().join("/");

/** "14/05/2026", or "14/05/2026 - 01/06/2026" for more than one day. */
export const formatDates = ({ startDate, endDate }: RequestSlot) =>
  startDate === endDate
    ? formatDate(startDate)
    : `${formatDate(startDate)} - ${formatDate(endDate)}`;

export const formatTimes = ({ startTime, endTime }: RequestSlot) =>
  `${startTime} - ${endTime}`;

/** "MON, TUE", or "" when the booking does not repeat by weekday. */
export const formatWeekdays = ({ weekdays = [] }: RequestSlot) =>
  weekdays.map((day) => WEEKDAYS[day]).join(", ");

/** 2026-10 -> ตุลาคม 2569. The design uses Buddhist years here (question 7). */
export function formatMonth(month: string) {
  const [year, index] = month.split("-").map(Number) as [number, number];
  return `${MONTHS[index - 1]} ${year + 543}`;
}
