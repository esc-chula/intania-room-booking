import { canCancel } from "@/domain/booking";
import { toBookingRequest } from "./map-request";
import {
  queryRequests,
  type BookingRequest,
  type RequestPage,
  type RequestQuery,
} from "./requests";
import { SAMPLE_REQUESTS } from "./sample-requests";

// Sample data for now (open question 1). It lives in this browser tab, so a
// reload undoes every cancellation. When the API has endpoints, only the
// functions in this file change.
const sampleRequests = () => SAMPLE_REQUESTS.map(toBookingRequest);
let requests = sampleRequests();

/** For tests: undoes every cancellation. */
export function resetRequests() {
  requests = sampleRequests();
}

/** One page of the signed-in person's requests. */
export async function fetchRequests(query: RequestQuery): Promise<RequestPage> {
  return queryRequests(requests, query);
}

/** One request, or null when the person has no request with this ID. */
export async function fetchRequest(id: string): Promise<BookingRequest | null> {
  return requests.find((request) => request.id === id) ?? null;
}

/** Cancels a pending or approved request. */
export async function cancelRequest(id: string): Promise<void> {
  const request = await fetchRequest(id);
  if (!request) throw new Error("Request not found");
  if (!canCancel(request.status)) {
    throw new Error("Request can no longer be cancelled");
  }
  // Swedish dates are written YYYY-MM-DD HH:MM:SS, like the sample data.
  const [finishedAt = "", time = ""] = new Date()
    .toLocaleString("sv-SE", { timeZone: "Asia/Bangkok" })
    .split(" ");
  requests = requests.map((item) =>
    item.id === id
      ? {
          ...item,
          status: "cancelled",
          finishedAt,
          finishedTime: time.slice(0, 5),
        }
      : item,
  );
}
