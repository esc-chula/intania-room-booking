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
