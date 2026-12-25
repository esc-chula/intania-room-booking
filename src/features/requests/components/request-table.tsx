import { Fragment, type MouseEvent } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { BOOKING_TYPE_LABELS, toRequesterStatus } from "@/domain/booking";
import { cn } from "@/lib/utils";
import { formatDates, formatTimes, formatWeekdays } from "../lib/format";
import { SURFACE_STATES } from "../lib/interaction";
import type { BookingRequest, RequestSlot } from "../lib/requests";

const requestHref = (request: BookingRequest) =>
  `/requests/${encodeURIComponent(request.id)}`;

// The ID and the place: the design's list shows no activity name.
const requestLabel = (request: BookingRequest) =>
  `ดูคำขอ ${request.id} ${request.slots[0]?.location ?? "-"}`;

// The lg widths are the Figma frame's columns, with the gaps shared between
// neighbours. A tablet gives the status more room, so its badge fits.
const COLUMNS = [
  { label: "รหัสคำขอ", width: "w-[10%] lg:w-[9.6%]" },
  { label: "รูปแบบ", width: "w-[15%] lg:w-[16.3%]" },
  { label: "สถานที่", width: "w-[21%] lg:w-[23.9%]" },
  { label: "วันที่ใช้งาน", width: "w-[21%] lg:w-[22.1%]" },
  { label: "เวลาที่ใช้งาน", width: "w-[17%]" },
  { label: "สถานะ", width: "w-[16%] lg:w-[11.1%]" },
];

// Clicking anywhere in a request clicks its ID link, so the link stays the only
// tab stop and the only place that knows the route.
function openRequest(event: MouseEvent<HTMLTableSectionElement>) {
  if ((event.target as Element).closest("a")) return;
  // The person was selecting text in this request, not opening it.
  const selection = window.getSelection();
  if (
    selection?.toString() &&
    selection.containsNode(event.currentTarget, true)
  )
    return;
  const link = event.currentTarget.querySelector("a");
  if (!link) return;
  // link.click() does not carry Ctrl or Cmd, so open the new tab here.
  if (event.ctrlKey || event.metaKey) {
    window.open(link.href, "_blank", "noopener");
  } else {
    link.click();
  }
}

// Each place is its own table row, so its dates and times stay beside it when a
// long place name wraps. The request's own cells span those rows.
export function RequestTable({ requests }: { requests: BookingRequest[] }) {
  return (
    // Fixed, so the columns stay in place when a filter changes the rows.
    <table className="w-full table-fixed text-center text-sm lg:text-base">
      <colgroup>
        {COLUMNS.map(({ label, width }) => (
          <col key={label} className={width} />
        ))}
      </colgroup>
      <thead>
        <tr className="border-b">
          {COLUMNS.map(({ label }) => (
            <th key={label} scope="col" className="px-2 py-3 font-bold">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      {requests.map((request) => (
        <tbody
          key={request.id}
          className={cn("border-b align-top", SURFACE_STATES)}
          onClick={openRequest}
        >
          {request.slots.map((slot, index) => (
            <tr key={index}>
              {index === 0 ? (
                <>
                  <td rowSpan={request.slots.length} className="px-2">
                    <Link
                      href={requestHref(request)}
                      aria-label={requestLabel(request)}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-primary underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {request.id}
                    </Link>
                  </td>
                  <td rowSpan={request.slots.length} className="px-2 py-2.5">
                    {BOOKING_TYPE_LABELS[request.type]}
                  </td>
                </>
              ) : null}
              <td className="px-2 py-2.5 break-words">{slot.location}</td>
              <td className="px-2 py-2.5">
                <SlotDates slot={slot} />
              </td>
              <td className="px-2 py-2.5 whitespace-nowrap">
                {formatTimes(slot)}
              </td>
              {index === 0 ? (
                <td rowSpan={request.slots.length} className="px-2 py-2.5">
                  <StatusBadge status={toRequesterStatus(request.status)} />
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}

// The same requests on a phone: one tappable card each, headed by its first
// place, with the other values labelled.
export function RequestCards({ requests }: { requests: BookingRequest[] }) {
  return (
    <ul className="space-y-3">
      {requests.map((request) => (
        <li
          key={request.id}
          className={cn(
            "relative space-y-3 rounded-xl border bg-card p-4 focus-within:ring-[3px] focus-within:ring-ring/50",
            SURFACE_STATES,
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-muted-foreground">
                รหัสคำขอ {request.id}
              </p>
              <h3 className="text-base leading-6 font-semibold break-words">
                {/* The link covers the whole card. */}
                <Link
                  href={requestHref(request)}
                  aria-label={requestLabel(request)}
                  className="outline-none after:absolute after:inset-0"
                >
                  {request.slots[0]?.location ?? "-"}
                </Link>
              </h3>
            </div>
            <StatusBadge
              status={toRequesterStatus(request.status)}
              className="shrink-0"
            />
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-base">
            <CardField label="รูปแบบ">
              {BOOKING_TYPE_LABELS[request.type]}
            </CardField>
            {request.slots.map((slot, index) => (
              <Fragment key={index}>
                {index > 0 ? (
                  <>
                    <div aria-hidden className="col-span-2 my-2 border-t" />
                    <CardField label="สถานที่">{slot.location}</CardField>
                  </>
                ) : null}
                <CardField label="วันที่ใช้งาน">
                  <SlotDates slot={slot} />
                </CardField>
                <CardField label="เวลาที่ใช้งาน">{formatTimes(slot)}</CardField>
              </Fragment>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

function CardField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="col-span-2 grid grid-cols-subgrid">
      <dt className="text-sm leading-6 text-muted-foreground">{label}</dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

function SlotDates({ slot }: { slot: RequestSlot }) {
  const weekdays = formatWeekdays(slot);
  return (
    <>
      {formatDates(slot)}
      {weekdays ? <span className="block text-primary">{weekdays}</span> : null}
    </>
  );
}
