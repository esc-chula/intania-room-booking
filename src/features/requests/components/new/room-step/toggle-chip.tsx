import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** A button that stays pressed, for booking patterns and weekdays. */
export function ToggleChip({
  pressed,
  className,
  ...props
}: ComponentProps<"button"> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "h-11 min-w-11 rounded-sm border px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:h-9 lg:min-w-9",
        className,
        pressed && "border-primary bg-secondary text-primary",
      )}
      {...props}
    />
  );
}
