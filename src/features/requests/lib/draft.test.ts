import { describe, expect, it } from "bun:test";
import { emptyDraft, roomStepError, type Draft, type Entry } from "./draft";

const today = "2026-10-10";
const draft = emptyDraft("2026-10-26"); // a Monday
const entry: Entry = {
  roomId: "eng100-301",
  date: "2026-10-26",
  endDate: "2026-10-26",
  start: "13:00",
  end: "18:00",
};
const error = (changes: Partial<Draft>) =>
  roomStepError({ ...draft, booking: entry, ...changes }, today);

describe("roomStepError", () => {
  it("needs a vacant room and a valid slot", () => {
    expect(roomStepError(draft, today)).not.toBeNull();
    expect(error({ booking: { ...entry, roomId: "eng3-409" } })).not.toBeNull();
    expect(error({})).toBeNull();
  });

  it("checks the hours of every day in a range", () => {
    const toSaturday = { ...entry, endDate: "2026-10-31" };
    expect(error({ pattern: "range", booking: toSaturday })).not.toBeNull();
  });

  it("checks only the chosen weekdays of a weekly booking", () => {
    const booking = { ...entry, endDate: "2026-11-16" };
    expect(error({ pattern: "weekly", booking })).not.toBeNull();
    expect(error({ pattern: "weekly", booking, weekdays: [0, 2] })).toBeNull();
    expect(error({ pattern: "weekly", booking, weekdays: [5] })).not.toBeNull();
  });

  it("rejects rows that overlap in the same room", () => {
    expect(error({ pattern: "custom", rows: [entry] })).toBeNull();
    expect(error({ pattern: "custom", rows: [entry, entry] })).not.toBeNull();
    const other = { ...entry, roomId: "eng100-302" };
    expect(error({ pattern: "custom", rows: [entry, other] })).toBeNull();
  });
});
