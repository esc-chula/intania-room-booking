import { describe, expect, it } from "bun:test";
import {
  earliestBookingDate,
  slotError,
  timeSlots,
  projectCodeError,
} from "./booking-rules";

const today = "2026-10-10";
const slot = { date: "2026-10-26", start: "18:00", end: "20:00" };

describe("booking rules", () => {
  it("blocks dates less than 14 days ahead", () => {
    expect(earliestBookingDate(today)).toBe("2026-10-24");
    expect(slotError({ ...slot, date: "2026-10-23" }, today)).not.toBeNull();
    expect(slotError(slot, today)).toBeNull();
  });

  it("closes at 16:00 on weekends", () => {
    expect(timeSlots("2026-10-24").at(-1)).toBe("16:00");
    expect(timeSlots("2026-10-26").at(-1)).toBe("20:00");
    expect(slotError({ ...slot, date: "2026-10-24" }, today)).not.toBeNull();
  });

  it("needs the end after the start", () => {
    expect(slotError({ ...slot, end: "18:00" }, today)).not.toBeNull();
  });
});

describe("projectCodeError", () => {
  it("accepts only codes ending in 21", () => {
    expect(projectCodeError("6921")).toBeNull();
    expect(projectCodeError(" 6921 ")).toBeNull();
    expect(projectCodeError("6912")).not.toBeNull();
    expect(projectCodeError("2169")).not.toBeNull();
    expect(projectCodeError("")).not.toBeNull();
  });
});
