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
  /** D/M/YYYY as sent, both ends inclusive. Can be empty or not a real date. */
  startDate: string;
  endDate: string;
  /** As sent, e.g. 9:00 */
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
  /** YYYY-MM-DD */
  submittedAt: string;
  /** HH:MM */
  submittedTime: string;
  /** When it was approved, rejected or cancelled. Empty while pending. */
  finishedAt: string;
  finishedTime: string;
  slots: RequestSlot[];
  details: RequestDetails;
};

/** Only for the details page. An empty value was not given. */
export type RequestDetails = {
  requesterType: string;
  purpose: string;
  projectCode: string;
  namePrefix: string;
  requesterName: string;
  englishName: string;
  studentId: string;
  yearLevel: string;
  department: string;
  group: string;
  phone: string;
  email: string;
  lineId: string;
  equipment: string;
  otherDetails: string;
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

/** Months since year 0 for a D/M/YYYY date, or null when it is not a real date. */
function monthIndex(date: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date.trim());
  if (!match) return null;
  const [day, month, year] = match.slice(1).map(Number) as [
    number,
    number,
    number,
  ];
  // Date rolls 31/2 over into March, so a changed month means a bad date.
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
    ? year * 12 + month - 1
    : null;
}

/** Months (YYYY-MM) a slot touches. None when either date cannot be read. */
function slotMonths({ startDate, endDate }: RequestSlot) {
  const first = monthIndex(startDate);
  const last = monthIndex(endDate);
  if (first === null || last === null) return [];
  const months: string[] = [];
  for (let index = first; index <= last; index++) {
    const year = String(Math.floor(index / 12)).padStart(4, "0");
    months.push(`${year}-${String((index % 12) + 1).padStart(2, "0")}`);
  }
  return months;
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
