import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({
  className,
  label,
  id,
  ...props
}: React.ComponentProps<"textarea"> & { label: string }) {
  const generatedId = React.useId();
  const textareaId = id ?? generatedId;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={textareaId} className="text-sm leading-6 font-medium">
        {label}
        {props.required ? <span aria-hidden> *</span> : null}
      </label>
      <textarea
        id={textareaId}
        data-slot="textarea"
        rows={3}
        className={cn(
          "w-full rounded-sm border border-field-border bg-card p-3 text-base outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export { Textarea };
