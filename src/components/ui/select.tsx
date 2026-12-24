"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import {
  chevronClass,
  FIELD_POPUP_OFFSET,
  fieldClass,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.Trigger>,
  "value" | "onChange"
> & {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
};

// Follows the Select of the ESC design system (github.com/esc-chula/esc-ui).
function Select({
  value,
  onValueChange,
  options,
  className,
  ...props
}: SelectProps) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        data-slot="select"
        className={cn(fieldClass, className)}
        {...props}
      >
        <span className="truncate">
          <SelectPrimitive.Value />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown className={chevronClass} />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={FIELD_POPUP_OFFSET}
          className="z-50 max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[calc(var(--radix-select-trigger-width)/var(--canvas-scale,1))] canvas-zoom overflow-hidden rounded-sm border bg-popover text-popover-foreground shadow-lg"
        >
          <SelectPrimitive.Viewport className="space-y-0.5 p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                // Rows close to the field's height, with the text in line with it.
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 text-sm outline-none select-none data-[highlighted]:bg-muted data-[state=checked]:bg-secondary data-[state=checked]:font-medium data-[state=checked]:text-primary"
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Check aria-hidden className="size-4 shrink-0" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export { Select };
