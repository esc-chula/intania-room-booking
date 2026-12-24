import type { ComponentProps } from "react";
import { Select } from "@/components/ui/select";
import { timeSlots, type TimeSlot } from "@/domain/booking-rules";

export function SelectField({
  label,
  labelClassName,
  ...props
}: ComponentProps<typeof Select> & {
  label: string;
  labelClassName?: string;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm leading-6 font-medium">
      <span className={labelClassName}>{label}</span>
      <Select {...props} className="font-normal" />
    </label>
  );
}

/** The start and end pickers, offering the half hours open on the date. */
export function TimeFields({
  value,
  onChange,
  invalid,
  labelClassName,
}: {
  value: TimeSlot;
  onChange: (changes: Partial<TimeSlot>) => void;
  invalid?: boolean;
  labelClassName?: string;
}) {
  const slots = timeSlots(value.date);
  // Keep a time the new date no longer offers, so the field does not silently
  // show another one. slotError tells the person to change it.
  const options = (current: string) =>
    [...new Set([...slots, current])]
      .sort()
      .map((time) => <option key={time}>{time}</option>);

  return (
    <>
      <SelectField
        label="เวลาเริ่ม"
        value={value.start}
        aria-invalid={invalid}
        labelClassName={labelClassName}
        onChange={(event) => onChange({ start: event.target.value })}
      >
        {options(value.start)}
      </SelectField>
      <SelectField
        label="เวลาสิ้นสุด"
        value={value.end}
        aria-invalid={invalid}
        labelClassName={labelClassName}
        onChange={(event) => onChange({ end: event.target.value })}
      >
        {options(value.end)}
      </SelectField>
    </>
  );
}
