import * as React from "react";
import { cn } from "@/lib/utils";

type InputProps = React.ComponentProps<"input"> & {
  /** Turns the input into a form field: label, note and the form's look. */
  label?: string;
  hint?: string;
  error?: string | null;
  /** A unit shown inside the field, such as "คน". */
  suffix?: string;
  wrapperClassName?: string;
};

// Matches designs/components/input.svg: 42px tall, 11px radius, muted placeholder.
// With a label it follows the new request form frames instead.
function Input({
  className,
  type = "text",
  label,
  hint,
  error,
  suffix,
  wrapperClassName,
  id,
  ...props
}: InputProps) {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const note = error ?? hint;

  const input = (
    <input
      id={label ? inputId : id}
      type={type}
      data-slot="input"
      aria-invalid={error ? true : undefined}
      aria-describedby={note ? `${inputId}-note` : undefined}
      className={cn(
        "h-11 w-full min-w-0 rounded-[11px] border border-input bg-card px-3 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive lg:h-10 lg:text-sm",
        label &&
          "h-11.5 rounded-sm border-field-border font-normal focus-visible:border-field-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 aria-invalid:border-primary lg:h-11.5 lg:text-base",
        suffix && "pr-12",
        className,
      )}
      {...props}
    />
  );
  if (!label) return input;

  return (
    <div className={cn("flex min-w-0 flex-col gap-2", wrapperClassName)}>
      <label htmlFor={inputId} className="text-sm leading-6 font-medium">
        {label}
        {props.required ? <span aria-hidden> *</span> : null}
      </label>
      <div className="relative">
        {input}
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-base text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
      {note ? (
        <p
          id={`${inputId}-note`}
          className={cn(
            "text-xs",
            error ? "text-status-rejected-foreground" : "text-muted-foreground",
          )}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}

export { Input };
