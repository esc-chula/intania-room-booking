import {
  toRequesterStatus,
  type BookingStatus,
  type BookingType,
  type RequesterStatus,
} from "@/domain/booking";

/** 0 = Monday, as in the calendar screens. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** One place with its dates and times. A request can hold several. */
export type RequestSlot = {
  location: string;
  /** YYYY-MM-DD, both ends inclusive. */
  startDate: string;
  endDate: string;
  /** HH:MM */
  startTime: string;
  endTime: string;
  /** Only for bookings that repeat on some days of the week. */
  weekdays?: Weekday[];
};

export type BookingRequest = {
  id: string;
  title: string;
  type: BookingType;
  status: BookingStatus;
  /** Bangkok time, e.g. 2026-10-01T09:00:00+07:00 */
  submittedAt: string;
  slots: RequestSlot[];
};

export type RequestSort = "newest" | "oldest";

export type RequestQuery = {
  search: string;
  /** Empty means every status. */
  statuses: RequesterStatus[];
  /** YYYY-MM, or "" for every month. */
  month: string;
  /** "" for every type. */
  type: BookingType | "";
  sort: RequestSort;
  /** Starts at 1. */
  page: number;
};

export type RequestPage = {
  items: BookingRequest[];
  /** Requests that match the query, on every page. */
  total: number;
  page: number;
  pageCount: number;
  /** Per status, for the other filters: choosing a status does not change it. */
  counts: Record<RequesterStatus, number>;
  /** Every month that has a request, newest first, for the month filter. */
  months: string[];
};

export const PAGE_SIZE = 10;

export const DEFAULT_REQUEST_QUERY: RequestQuery = {
  search: "",
  statuses: [],
  month: "",
  type: "",
  sort: "newest",
  page: 1,
};

/** Months (YYYY-MM) from the first to the last day of a slot. */
function slotMonths({ startDate, endDate }: RequestSlot) {
  const last = endDate.slice(0, 7);
  const months: string[] = [];
  let [year, month] = startDate.split("-").map(Number) as [number, number];
  for (;;) {
    const current = `${year}-${String(month).padStart(2, "0")}`;
    if (current > last) return months;
    months.push(current);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
}

const requestMonths = (request: BookingRequest) =>
  request.slots.flatMap(slotMonths);

function matchesSearch(request: BookingRequest, search: string) {
  const term = search.trim().toLowerCase();
  return [
    request.id,
    request.title,
    ...request.slots.map((slot) => slot.location),
  ].some((text) => text.toLowerCase().includes(term));
}

/** Filters, sorts and pages requests the way the list screen asks for them. */
export function queryRequests(
  requests: BookingRequest[],
  query: RequestQuery,
): RequestPage {
  const matching = requests.filter(
    (request) =>
      matchesSearch(request, query.search) &&
      (!query.type || request.type === query.type) &&
      (!query.month || requestMonths(request).includes(query.month)),
  );

  const counts = { pending: 0, approved: 0, cancelled: 0 };
  for (const request of matching) counts[toRequesterStatus(request.status)]++;

  const direction = query.sort === "newest" ? -1 : 1;
  const results = matching
    .filter(
      (request) =>
        query.statuses.length === 0 ||
        query.statuses.includes(toRequesterStatus(request.status)),
    )
    .sort(
      (a, b) =>
        direction * (Date.parse(a.submittedAt) - Date.parse(b.submittedAt)),
    );

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, query.page), pageCount);
  return {
    items: results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: results.length,
    page,
    pageCount,
    counts,
    months: [...new Set(requests.flatMap(requestMonths))].sort().reverse(),
  };
}
