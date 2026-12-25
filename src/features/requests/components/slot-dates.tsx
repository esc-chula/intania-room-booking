import { formatDates, formatWeekdays } from "../lib/format";
import type { RequestSlot } from "../lib/requests";

/** A slot's dates, with the weekdays under them when it repeats weekly. */
export function SlotDates({ slot }: { slot: RequestSlot }) {
  const weekdays = formatWeekdays(slot);
  return (
    <>
      {formatDates(slot)}
      {weekdays ? <span className="block text-primary">{weekdays}</span> : null}
    </>
  );
}
