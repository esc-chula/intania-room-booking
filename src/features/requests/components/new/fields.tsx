import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

// 16px at every width. Input shrinks to 14px on desktop unless told not to.
const TEXT_CLASS =
  "rounded-sm border-field-border text-base font-normal focus-visible:border-field-border focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 aria-invalid:border-primary lg:text-base";

function Field({
  id,
  label,
  required,
  labelClassName,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  labelClassName?: string;
  hint?: string;
  error?: string | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-2", className)}>
      <label
        htmlFor={id}
        className={cn("text-sm leading-6 font-medium", labelClassName)}
      >
        {label}
        {required ? <span aria-hidden> *</span> : null}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-note`}
          className="text-xs text-status-rejected-foreground"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-note`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type FieldProps = Omit<Parameters<typeof Field>[0], "id" | "children">;

export function SelectField({
  label,
  required,
  labelClassName,
  hint,
  error,
  ...props
}: ComponentProps<typeof Select> & Omit<FieldProps, "className">) {
  const id = useId();
  return (
    <Field {...{ id, label, required, labelClassName, hint, error }}>
      <Select
        id={id}
        aria-required={required}
        aria-describedby={hint || error ? `${id}-note` : undefined}
        {...props}
      />
    </Field>
  );
}

export function TextField({
  label,
  required,
  hint,
  error,
  className,
  suffix,
  onChange,
  ...props
}: Omit<ComponentProps<"input">, "onChange"> &
  FieldProps & {
    /** A unit shown inside the field, such as "คน". */
    suffix?: string;
    onChange: (value: string) => void;
  }) {
  const id = useId();
  return (
    <Field {...{ id, label, required, hint, error, className }}>
      <div className="relative">
        <Input
          id={id}
          required={required}
          aria-invalid={!!error}
          aria-describedby={hint || error ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(TEXT_CLASS, "h-11.5 lg:h-11.5", suffix && "pr-12")}
          {...props}
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-base text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </Field>
  );
}

export function TextAreaField({
  label,
  required,
  onChange,
  ...props
}: Omit<ComponentProps<"textarea">, "onChange"> & {
  label: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <Field {...{ id, label, required }}>
      <textarea
        id={id}
        required={required}
        rows={3}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          TEXT_CLASS,
          "w-full border bg-card p-3 outline-none placeholder:text-muted-foreground",
        )}
        {...props}
      />
    </Field>
  );
}
