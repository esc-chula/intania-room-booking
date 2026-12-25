import { describe, expect, it } from "bun:test";
import { BOOKING_TYPES } from "@/domain/booking";
import { toBookingRequest, type SheetBookingItem } from "./map-request";
import { SAMPLE_REQUESTS } from "./sample-requests";

const item: SheetBookingItem = {
  id: "7",
  name: "Test Requester",
  room: "ENG 3/Test room",
  start_date: "1/7/2026",
  end_date: "29/7/2026",
  start_time: "9:00",
  end_time: "16:00",
  status: "rejected",
  conflicted: true,
  project_name: "Test project",
  booking_type: "WEEKLY",
  weekdays: ["MON", "TUE"],
  submitted_at: "2026-06-10",
};

describe("toBookingRequest", () => {
  // toEqual also proves that the requester and the conflict are left out.
  it("maps the API's fields and keeps dates, times and rejected as sent", () => {
    expect(toBookingRequest(item)).toEqual({
      id: "7",
      title: "Test project",
      type: "weekly",
      status: "rejected",
      submittedAt: "2026-06-10",
      slots: [
        {
          location: "ENG 3/Test room",
          startDate: "1/7/2026",
          endDate: "29/7/2026",
          startTime: "9:00",
          endTime: "16:00",
          weekdays: [0, 1],
        },
      ],
    });
  });

  it("uses - for a missing project name or room", () => {
    const request = toBookingRequest({ ...item, project_name: "", room: "" });
    expect(request.title).toBe("-");
    expect(request.slots[0]?.location).toBe("-");
  });

  it("keeps weekdays for weekly bookings only", () => {
    const request = toBookingRequest({ ...item, booking_type: "CUSTOM" });
    expect(request.slots[0]?.weekdays).toBeUndefined();
  });
});

describe("SAMPLE_REQUESTS", () => {
  it("covers every booking type with unique IDs", () => {
    const requests = SAMPLE_REQUESTS.map(toBookingRequest);
    expect(new Set(requests.map((request) => request.type)).size).toBe(
      BOOKING_TYPES.length,
    );
    expect(new Set(requests.map((request) => request.id)).size).toBe(
      requests.length,
    );
  });
});
