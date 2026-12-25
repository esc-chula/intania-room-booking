import type { BookingStatus, BookingType } from "@/domain/booking";
import { WEEKDAYS } from "./format";
import type { BookingRequest, Weekday } from "./requests";

/** A booking as the API's sheet endpoint sends it, plus mock-only fields. */
export type SheetBookingItem = {
  id: string;
  /** The person who asked, not the activity. Only the details page shows it. */
  name: string;
  room: string;
  /** Dates (D/M/YYYY) and times are the sheet's own text and can be empty. */
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  /** The API never sends "rejected" today. */
  status: BookingStatus;
  /** For OS only, so it never reaches the person who asked. */
  conflicted: boolean;

  // Mock only: the API does not send these.
  project_name: string;
  booking_type: "ONE_DAY" | "CONTINUOUS_DAYS" | "WEEKLY" | "CUSTOM";
  weekdays: (typeof WEEKDAYS)[number][];
  /** YYYY-MM-DD */
  submitted_at: string;
  /** HH:MM */
  submitted_time: string;
  /** When it was approved, rejected or cancelled. Empty while pending. */
  finished_at: string;
  finished_time: string;
  requester_type: string;
  purpose: string;
  project_code: string;
  name_prefix: string;
  name_en: string;
  /** Ten digits, starting with 6 and ending with 21. */
  student_id: string;
  year: string;
  department: string;
  group: string;
  phone: string;
  email: string;
  line_id: string;
  equipment: string;
  other_details: string;
};

const TYPES: Record<SheetBookingItem["booking_type"], BookingType> = {
  ONE_DAY: "single-day",
  CONTINUOUS_DAYS: "multi-day",
  WEEKLY: "weekly",
  CUSTOM: "custom",
};

/** The only place that knows both the API's field names and ours. */
export function toBookingRequest(item: SheetBookingItem): BookingRequest {
  return {
    id: item.id,
    title: item.project_name || "-",
    type: TYPES[item.booking_type],
    status: item.status,
    submittedAt: item.submitted_at,
    submittedTime: item.submitted_time,
    finishedAt: item.finished_at,
    finishedTime: item.finished_time,
    slots: [
      {
        location: item.room || "-",
        startDate: item.start_date,
        endDate: item.end_date,
        startTime: item.start_time,
        endTime: item.end_time,
        weekdays:
          item.booking_type === "WEEKLY"
            ? item.weekdays.map((day) => WEEKDAYS.indexOf(day) as Weekday)
            : undefined,
      },
    ],
    details: {
      requesterType: item.requester_type,
      purpose: item.purpose,
      projectCode: item.project_code,
      namePrefix: item.name_prefix,
      requesterName: item.name,
      englishName: item.name_en,
      studentId: item.student_id,
      yearLevel: item.year,
      department: item.department,
      group: item.group,
      phone: item.phone,
      email: item.email,
      lineId: item.line_id,
      equipment: item.equipment,
      otherDetails: item.other_details,
    },
  };
}
