import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const STEPS = ["เลือกห้อง", "กรอกรายละเอียด", "ตรวจสอบข้อมูล"];

export function Stepper({
  current,
  reachable,
  onSelect,
}: {
  current: number;
  /** The furthest step the person may open. */
  reachable: number;
  onSelect: (step: number) => void;
}) {
  return (
    <ol className="grid grid-cols-3 gap-2 rounded-lg border bg-card p-2 md:p-4">
      {STEPS.map((label, index) => {
        const active = index === current;
        const done = index < current;
        return (
          <li key={label}>
            <button
              type="button"
              aria-current={active ? "step" : undefined}
              disabled={index > reachable}
              onClick={() => onSelect(index)}
              className={cn(
                "flex min-h-11 w-full flex-col items-center gap-1 rounded-sm p-1 text-center text-xs outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 md:flex-row md:gap-3 md:text-left md:text-base",
                active ? "font-semibold text-primary" : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold",
                  active || done
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted",
                )}
              >
                {done ? (
                  <Check aria-label="เสร็จแล้ว" className="size-4" />
                ) : (
                  index + 1
                )}
              </span>
              {label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
