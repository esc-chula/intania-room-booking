import type { RequesterStatus } from "@/domain/booking";
import { formatDates } from "./format";
import { toBookingRequest } from "./map-request";
import { SAMPLE_REQUESTS } from "./sample-requests";

export type RequestNotification = {
  requestId: string;
  status: Extract<RequesterStatus, "approved" | "cancelled">;
  /** The place and dates of the request. */
  detail: string;
  /** When the status changed, as written in the data. */
  time: string;
};

// Each one records what happened, so it keeps its status when the request
// changes later. The place, dates and time come from the sample request.
function sampleNotification(
  requestId: string,
  status: RequestNotification["status"],
): RequestNotification {
  const item = SAMPLE_REQUESTS.find((request) => request.id === requestId);
  if (!item) throw new Error(`No sample request ${requestId}`);
  const { slots, finishedAt, finishedTime } = toBookingRequest(item);
  return {
    requestId,
    status,
    detail: slots
      .map((slot) => `${slot.location} • ${formatDates(slot)}`)
      .join(", "),
    time: `${finishedAt} ${finishedTime}`,
  };
}

export const SAMPLE_NOTIFICATIONS = [
  sampleNotification("1", "approved"),
  sampleNotification("4", "cancelled"),
];
