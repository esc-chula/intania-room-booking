import { describe, expect, it } from "bun:test";
import {
  formatDates,
  formatMonth,
  formatTimes,
  formatWeekdays,
} from "./format";
import { toBookingRequest } from "./map-request";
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
    submittedAt: `2026-10-${id}`,
    submittedTime: "10:00",
    finishedAt: "",
    finishedTime: "",
    details: toBookingRequest(SAMPLE_REQUESTS[0]!).details,
    slots: [
      {
        location: "ENG3 301",
        startDate: "2/11/2026",
        endDate: "2/11/2026",
        startTime: "9:00",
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
      slots: [{ ...slot!, startDate: "30/11/2026", endDate: "1/1/2027" }],
    });
    expect(run([long]).months).toEqual(["2027-01", "2026-12", "2026-11"]);
    expect(ids([long], { month: "2026-12" })).toEqual(["01"]);
    expect(ids([long], { month: "2027-02" })).toEqual([]);
  });

  it.each([
    ["", ""],
    ["31/2/2027", "31/2/2027"],
    ["2/11/2026", "31/2/2027"],
    ["not a date", "2/11/2026"],
  ])("skips the months of %p - %p but still lists it", (startDate, endDate) => {
    const [slot] = request("01").slots;
    const bad = request("01", { slots: [{ ...slot!, startDate, endDate }] });
    expect(run([bad]).months).toEqual([]);
    expect(ids([bad])).toEqual(["01"]);
    expect(ids([bad], { month: "2026-11" })).toEqual([]);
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

describe("format", () => {
  const [slot] = request("01").slots;

  it("shows dates and times as sent, once when both ends match", () => {
    expect(formatDates(slot!)).toBe("2/11/2026");
    expect(formatDates({ ...slot!, endDate: "1/12/2026" })).toBe(
      "2/11/2026 - 1/12/2026",
    );
    expect(formatDates({ ...slot!, endDate: "31/2/2027" })).toBe(
      "2/11/2026 - 31/2/2027",
    );
    expect(formatTimes(slot!)).toBe("9:00 - 10:00");
  });

  it("shows - for an empty date", () => {
    expect(formatDates({ ...slot!, startDate: "", endDate: "" })).toBe("-");
    expect(formatDates({ ...slot!, endDate: "" })).toBe("2/11/2026 - -");
  });

  it("follows the design's weekdays and months", () => {
    expect(formatWeekdays({ ...slot!, weekdays: [0, 1] })).toBe("MON, TUE");
    expect(formatWeekdays({ ...slot!, weekdays: [0, 1, 2, 3, 4, 5, 6] })).toBe(
      "MON, TUE, WED, THU, FRI, SAT, SUN",
    );
    expect(formatWeekdays(slot!)).toBe("");
    expect(formatMonth("2026-10")).toBe("ตุลาคม 2569");
  });
});
