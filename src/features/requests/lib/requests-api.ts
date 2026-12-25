import { toBookingRequest } from "./map-request";
import { queryRequests, type RequestPage, type RequestQuery } from "./requests";
import { SAMPLE_REQUESTS } from "./sample-requests";

/**
 * One page of the signed-in person's requests. Sample data for now (open
 * question 1). When the API has an endpoint, only this function changes.
 */
export async function fetchRequests(query: RequestQuery): Promise<RequestPage> {
  return queryRequests(SAMPLE_REQUESTS.map(toBookingRequest), query);
}
