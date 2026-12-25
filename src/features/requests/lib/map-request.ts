import type { BookingStatus, BookingType } from "@/domain/booking";
import { WEEKDAYS } from "./format";
import type { BookingRequest, Weekday } from "./requests";

/** A booking as the API's sheet endpoint sends it, plus mock-only fields. */
export type SheetBookingItem = {
  id: string;
  /** The person who asked, not the activity. The list does not show it. */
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
  };
}
