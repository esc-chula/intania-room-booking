import { Check, X } from "lucide-react";
import { BOOKING_STATUS_LABELS, toRequesterStatus } from "@/domain/booking";
import { cn } from "@/lib/utils";
import type { BookingRequest } from "../lib/requests";

type Step = {
  title: string;
  description: string;
  state: "done" | "stopped" | "current" | "next";
};

const formatMoment = (date: string, time: string) => `${date} • ${time} น.`;

// The design draws the pending steps only. A cancelled request skips the review
// step, because we do not know whether anyone reviewed it.
function stepsOf(request: BookingRequest): Step[] {
  const status = toRequesterStatus(request.status);
  const submitted: Step = {
    title: "ส่งคำขอแล้ว",
    description: formatMoment(request.submittedAt, request.submittedTime),
    state: "done",
  };
  const finished = formatMoment(request.finishedAt, request.finishedTime);

  if (status === "cancelled") {
    return [
      submitted,
      {
        title: BOOKING_STATUS_LABELS[status],
        description: finished,
        state: "stopped",
      },
    ];
  }
  if (status === "approved") {
    return [
      submitted,
      {
        title: "อยู่ระหว่างพิจารณา",
        description: "พิจารณาเรียบร้อยแล้ว",
        state: "done",
      },
      {
        title: BOOKING_STATUS_LABELS[status],
        description: finished,
        state: "done",
      },
    ];
  }
  return [
    submitted,
    {
      title: "อยู่ระหว่างพิจารณา",
      description: "รอเจ้าหน้าที่ตรวจสอบ",
      state: "current",
    },
    {
      title: "แจ้งผลการพิจารณา",
      description: "ยังไม่ดำเนินการ",
      state: "next",
    },
  ];
}

const MARKERS: Record<Step["state"], string> = {
  done: "bg-primary text-primary-foreground",
  stopped: "bg-primary text-primary-foreground",
  current: "bg-secondary",
  next: "bg-border",
};

// Steps run down the page on a phone and across it from md.
export function RequestTimeline({ request }: { request: BookingRequest }) {
  return (
    <section
      aria-labelledby="request-timeline"
      className="space-y-5 rounded-[10px] border bg-card p-4 md:p-6"
    >
      <h2 id="request-timeline" className="text-xl font-semibold">
        ลำดับการดำเนินการ
      </h2>
      <ol className="flex flex-col gap-5 md:flex-row md:gap-6">
        {stepsOf(request).map((step) => (
          <li
            key={step.title}
            aria-current={step.state === "current" ? "step" : undefined}
            className="flex min-w-0 gap-3 md:flex-1 md:flex-col md:items-center md:gap-2.5 md:text-center"
          >
            <span
              aria-hidden
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full",
                MARKERS[step.state],
              )}
            >
              {step.state === "done" ? <Check className="size-4" /> : null}
              {step.state === "stopped" ? <X className="size-4" /> : null}
            </span>
            <div className="min-w-0 space-y-1 md:space-y-2.5">
              <p className="text-base leading-6 font-semibold">{step.title}</p>
              <p className="text-sm leading-6 text-muted-foreground">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
