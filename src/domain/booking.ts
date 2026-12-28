export const BOOKING_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "cancelled",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "รอดำเนินการ",
  approved: "อนุมัติแล้ว",
  rejected: "ไม่อนุมัติ",
  cancelled: "ยกเลิก",
};

export const LOCATION_STATUSES = [
  "vacant",
  "booked",
  "restricted",
  "unavailable",
  "conflicted", // OS only
] as const;
export type LocationStatus = (typeof LOCATION_STATUSES)[number];

export const LOCATION_STATUS_LABELS: Record<LocationStatus, string> = {
  vacant: "ว่าง",
  booked: "มีการจองแล้ว",
  restricted: "จำกัดสิทธิ์การใช้งาน",
  unavailable: "ไม่พร้อมใช้งาน",
  conflicted: "จองซ้อน",
};

export type UserRole = "os" | "user-a" | "user-b";

// The values of the รูปแบบ column in the request history design. Not confirmed
// as the four booking types yet, see open question 34.
export const BOOKING_TYPES = [
  "single-day",
  "multi-day",
  "weekly",
  "custom",
] as const;
export type BookingType = (typeof BOOKING_TYPES)[number];

export const BOOKING_TYPE_LABELS: Record<BookingType, string> = {
  "single-day": "ภายใน 1 วัน",
  "multi-day": "ต่อเนื่องหลายวัน",
  weekly: "ประจำสัปดาห์",
  custom: "รูปแบบอื่น",
};

export type RequesterStatus = Exclude<BookingStatus, "rejected">;

/** The status shown to the person who asked: a rejected request reads as ยกเลิก. */
export function toRequesterStatus(status: BookingStatus): RequesterStatus {
  return status === "rejected" ? "cancelled" : status;
}

/** Whether the person who asked can still cancel. Finished requests stay as they are. */
export const canCancel = (status: BookingStatus) =>
  status === "pending" || status === "approved";
