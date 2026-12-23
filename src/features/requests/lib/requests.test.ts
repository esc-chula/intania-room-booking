import { describe, expect, it } from "bun:test";
import { BOOKING_STATUSES, BOOKING_TYPES } from "@/domain/booking";
import { formatDates, formatMonth, formatWeekdays } from "./format";
import {
  DEFAULT_REQUEST_QUERY,
  PAGE_SIZE,
  queryRequests,
  type BookingRequest,
  type RequestQuery,
} from "./requests";
import { SAMPLE_REQUESTS } from "./sample-requests";

function request(
  id: string,
  overrides: Partial<BookingRequest> = {},
): BookingRequest {
  return {
    id,
    title: `Activity ${id}`,
    type: "single-day",
    status: "pending",
    submittedAt: `2026-10-${id}T09:00:00+07:00`,
    slots: [
      {
        location: "ENG3 301",
        startDate: "2026-11-02",
        endDate: "2026-11-02",
        startTime: "09:00",
        endTime: "10:00",
      },
    ],
    ...overrides,
  };
}

const run = (requests: BookingRequest[], query: Partial<RequestQuery> = {}) =>
  queryRequests(requests, { ...DEFAULT_REQUEST_QUERY, ...query });

const ids = (requests: BookingRequest[], query?: Partial<RequestQuery>) =>
  run(requests, query).items.map((item) => item.id);

describe("queryRequests", () => {
  it("counts and filters a rejected request as cancelled", () => {
    const requests = [
      request("01", { status: "rejected" }),
      request("02", { status: "cancelled" }),
      request("03", { status: "approved" }),
    ];
    const result = run(requests, { statuses: ["cancelled"] });
    expect(result.items.map((item) => item.id)).toEqual(["02", "01"]);
    expect(result.counts).toEqual({ pending: 0, approved: 1, cancelled: 2 });
  });

  it("searches the ID, activity and every place, ignoring case", () => {
    const [slot] = request("01").slots;
    const requests = [
      request("01"),
      request("02", { title: "Robot Club" }),
      request("03", { slots: [slot!, { ...slot!, location: "ENG100 305" }] }),
    ];
    expect(ids(requests, { search: " robot " })).toEqual(["02"]);
    expect(ids(requests, { search: "eng100" })).toEqual(["03"]);
    expect(ids(requests, { search: "01" })).toContain("01");
  });

  it("matches every month a booking touches, across a new year", () => {
    const [slot] = request("01").slots;
    const long = request("01", {
      slots: [{ ...slot!, startDate: "2026-11-30", endDate: "2027-01-01" }],
    });
    expect(run([long]).months).toEqual(["2027-01", "2026-12", "2026-11"]);
    expect(ids([long], { month: "2026-12" })).toEqual(["01"]);
    expect(ids([long], { month: "2027-02" })).toEqual([]);
  });

  it("filters by type", () => {
    const requests = [request("01"), request("02", { type: "weekly" })];
    expect(ids(requests, { type: "weekly" })).toEqual(["02"]);
  });

  it("sorts by submission time in both directions", () => {
    const requests = [request("02"), request("03"), request("01")];
    expect(ids(requests)).toEqual(["03", "02", "01"]);
    expect(ids(requests, { sort: "oldest" })).toEqual(["01", "02", "03"]);
  });

  it("splits pages and keeps the page in range", () => {
    const requests = Array.from({ length: PAGE_SIZE + 1 }, (_, i) =>
      request(String(i + 1).padStart(2, "0")),
    );
    expect(run(requests).items).toHaveLength(PAGE_SIZE);
    expect(ids(requests, { page: 2 })).toEqual(["01"]);
    expect(run(requests, { page: 9 }).page).toBe(2);
    expect(run([], { page: 3 })).toMatchObject({ page: 1, pageCount: 1 });
  });
});

describe("SAMPLE_REQUESTS", () => {
  it("covers every booking type and status with unique IDs", () => {
    const types = new Set(SAMPLE_REQUESTS.map((item) => item.type));
    const statuses = new Set(SAMPLE_REQUESTS.map((item) => item.status));
    expect(types.size).toBe(BOOKING_TYPES.length);
    expect(statuses.size).toBe(BOOKING_STATUSES.length);
    expect(new Set(SAMPLE_REQUESTS.map((item) => item.id)).size).toBe(
      SAMPLE_REQUESTS.length,
    );
  });
});

describe("format", () => {
  it("follows the design's dates, weekdays and months", () => {
    const [slot] = request("01").slots;
    expect(formatDates(slot!)).toBe("02/11/2026");
    expect(formatDates({ ...slot!, endDate: "2026-12-01" })).toBe(
      "02/11/2026 - 01/12/2026",
    );
    expect(formatWeekdays({ ...slot!, weekdays: [0, 1] })).toBe("MON, TUE");
    expect(formatWeekdays({ ...slot!, weekdays: [0, 1, 2, 3, 4, 5, 6] })).toBe(
      "MON, TUE, WED, THU, FRI, SAT, SUN",
    );
    expect(formatWeekdays(slot!)).toBe("");
    expect(formatMonth("2026-10")).toBe("ตุลาคม 2569");
  });
});
