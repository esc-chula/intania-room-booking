import { useId, type ComponentProps } from "react";
import { Select } from "@/components/ui/select";
import { timeSlots, type TimeSlot } from "@/domain/booking-rules";
import { cn } from "@/lib/utils";

export function SelectField({
  label,
  labelClassName,
  ...props
}: ComponentProps<typeof Select> & {
  label: string;
  labelClassName?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className={cn("text-sm leading-6 font-medium", labelClassName)}
      >
        {label}
      </label>
      <Select id={id} {...props} />
    </div>
  );
}

/** The start and end pickers, offering the half hours open on the date. */
export function TimeFields({
  value,
  onChange,
  invalid,
  labelClassName,
  className,
}: {
  value: TimeSlot;
  onChange: (changes: Partial<TimeSlot>) => void;
  invalid?: boolean;
  labelClassName?: string;
  className?: string;
}) {
  const slots = timeSlots(value.date);
  // Keep a time the new date no longer offers, so the field does not silently
  // show another one. slotError tells the person to change it.
  const options = (current: string) =>
    [...new Set([...slots, current])]
      .sort()
      .map((time) => ({ value: time, label: time }));

  return (
    <>
      <SelectField
        label="เวลาเริ่ม"
        value={value.start}
        aria-invalid={invalid}
        labelClassName={labelClassName}
        className={className}
        onValueChange={(start) => onChange({ start })}
        options={options(value.start)}
      />
      <SelectField
        label="เวลาสิ้นสุด"
        value={value.end}
        aria-invalid={invalid}
        labelClassName={labelClassName}
        className={className}
        onValueChange={(end) => onChange({ end })}
        options={options(value.end)}
      />
    </>
  );
}
