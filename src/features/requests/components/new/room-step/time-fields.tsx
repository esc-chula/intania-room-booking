import { timeSlots, type TimeSlot } from "@/domain/booking-rules";
import { SelectField } from "../fields";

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
