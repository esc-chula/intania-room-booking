import { describe, expect, it } from "bun:test";
import { BOOKING_STATUSES, canCancel } from "./booking";

describe("canCancel", () => {
  it("allows only pending and approved requests", () => {
    expect(BOOKING_STATUSES.filter(canCancel)).toEqual(["pending", "approved"]);
  });
});
