import { beforeEach, describe, expect, it } from "bun:test";
import { DEFAULT_REQUEST_QUERY } from "./requests";
import {
  cancelRequest,
  fetchRequest,
  fetchRequests,
  resetRequests,
} from "./requests-api";

beforeEach(resetRequests);

describe("cancelRequest", () => {
  it.each(["3", "1"])(
    "cancels request %s and updates the counts",
    async (id) => {
      const before = await fetchRequests(DEFAULT_REQUEST_QUERY);
      await cancelRequest(id);
      const request = await fetchRequest(id);
      expect(request?.status).toBe("cancelled");
      expect(request?.finishedAt).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(request?.finishedTime).toMatch(/^\d\d:\d\d$/);
      const after = await fetchRequests(DEFAULT_REQUEST_QUERY);
      expect(after.counts.cancelled).toBe(before.counts.cancelled + 1);
      expect(after.total).toBe(before.total);
    },
  );

  it("refuses a cancelled request and an unknown ID", async () => {
    const before = await fetchRequest("4");
    expect(cancelRequest("4")).rejects.toThrow("no longer be cancelled");
    expect(cancelRequest("999")).rejects.toThrow("not found");
    expect(await fetchRequest("4")).toEqual(before);
    expect(await fetchRequest("999")).toBeNull();
  });
});
