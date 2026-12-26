import { addDays, isWeekend } from "@/lib/dates";

// Epic 1 story 2: a hard block for every user and every room.
export const MIN_ADVANCE_DAYS = 14;

export const earliestBookingDate = (today: string) =>
  addDays(today, MIN_ADVANCE_DAYS);

// Epic 1 story 3 defaults. OS overrides per room and date are not available yet.
export const openingHours = (date: string) => ({
  open: "08:00",
  close: isWeekend(date) ? "16:00" : "20:00",
});

/** Every half hour from 08:00 to 20:00, narrowed to the date's hours. */
export function timeSlots(date: string) {
  const { open, close } = openingHours(date);
  return Array.from({ length: 25 }, (_, i) => {
    const minutes = 8 * 60 + i * 30;
    const hour = String(Math.floor(minutes / 60)).padStart(2, "0");
    return `${hour}:${minutes % 60 === 0 ? "00" : "30"}`;
  }).filter((time) => time >= open && time <= close);
}

/** OS accepts engineering project codes only, which end in 21. */
export function projectCodeError(code: string) {
  if (!code.trim()) return "กรุณากรอกรหัสโครงการ";
  return code.trim().endsWith("21") ? null : "รหัสโครงการต้องลงท้ายด้วย 21";
}

export type TimeSlot = { date: string; start: string; end: string };

/** Why a slot cannot be booked, in words for the user, or null when it can. */
export function slotError({ date, start, end }: TimeSlot, today: string) {
  if (!date) return "กรุณาเลือกวันที่ใช้งาน";
  if (date < earliestBookingDate(today)) {
    return `ต้องจองล่วงหน้าอย่างน้อย ${MIN_ADVANCE_DAYS} วัน`;
  }
  const { open, close } = openingHours(date);
  if (start < open || end > close) {
    return `วันที่เลือกจองได้ในช่วง ${open}–${close}`;
  }
  if (start >= end) return "เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม";
  return null;
}
