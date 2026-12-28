"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { Select as SelectPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<
  React.ComponentProps<typeof SelectPrimitive.Trigger>,
  "value" | "onChange"
> & {
  value: string;
  onValueChange: (value: string) => void;
  options: SelectOption[];
  /** Puts a label above the field. */
  label?: string;
  labelClassName?: string;
  hint?: string;
  required?: boolean;
};

// Follows the Select of the ESC design system (github.com/esc-chula/esc-ui).
function Select({
  value,
  onValueChange,
  options,
  className,
  label,
  labelClassName,
  hint,
  required,
  id,
  ...props
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;

  const select = (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        id={label ? selectId : id}
        data-slot="select"
        aria-required={required}
        aria-describedby={hint ? `${selectId}-note` : undefined}
        className={cn(
          "group flex h-11.5 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-sm border border-field-border bg-card px-3 text-left text-base outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-primary data-[state=open]:ring-2 data-[state=open]:ring-primary data-[state=open]:ring-offset-2",
          className,
        )}
        {...props}
      >
        <span className="truncate">
          <SelectPrimitive.Value />
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 opacity-50 transition-transform group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-[min(20rem,var(--radix-select-content-available-height))] min-w-[calc(var(--radix-select-trigger-width)/var(--canvas-scale,1))] canvas-zoom overflow-hidden rounded-sm border bg-popover text-popover-foreground shadow-lg"
        >
          <SelectPrimitive.Viewport className="space-y-0.5 p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                // Rows close to the field's height, with the text in line with it.
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-sm px-2 text-base outline-none select-none data-[highlighted]:bg-muted data-[state=checked]:bg-secondary data-[state=checked]:font-medium data-[state=checked]:text-primary"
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
  if (!label) return select;

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label
        htmlFor={selectId}
        className={cn("text-sm leading-6 font-medium", labelClassName)}
      >
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      {select}
      {hint ? (
        <p id={`${selectId}-note`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export { Select };
