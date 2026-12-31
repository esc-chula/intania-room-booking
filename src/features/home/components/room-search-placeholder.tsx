import { Calendar, ChevronDown, Search, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Layout only: every control is disabled and shows the design's example value.
// The search form of the new request screen replaces this whole file.
export function RoomSearchPlaceholder() {
  return (
    <section
      aria-labelledby="room-search"
      className="space-y-5 rounded-[10px] border bg-card p-4 md:p-6"
    >
      <div className="space-y-1">
        <h2 id="room-search" className="text-xl font-semibold">
          ค้นหาห้องว่าง
        </h2>
        <p className="text-sm leading-6 text-muted-foreground">
          ปรับตัวกรองเพื่อค้นหาห้องที่เหมาะกับกิจกรรมของคุณ
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Field label="วันที่ใช้งาน" value="26 ตุลาคม 2569" icon={Calendar} />
        <Field label="เวลาเริ่ม" value="18:00" icon={ChevronDown} />
        <Field label="เวลาสิ้นสุด" value="20:30" icon={ChevronDown} />
        <Field label="ความจุขั้นต่ำ" value="30" />
      </div>
      <div className="grid items-end gap-5 md:grid-cols-2 lg:grid-cols-[1fr_1fr_210px]">
        <Field label="ตึก/สถานที่" value="ทุกอาคาร" icon={ChevronDown} />
        <Field
          label="อุปกรณ์"
          value="โปรเจกเตอร์, ไมโครโฟน"
          icon={ChevronDown}
        />
        <Button disabled size="lg" className="w-full md:w-fit">
          <Search aria-hidden />
          ค้นหาห้องว่าง
        </Button>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm font-medium">
      <span>{label}</span>
      <span className="relative block">
        <Input
          disabled
          defaultValue={value}
          className={Icon ? "pr-10 font-normal" : "font-normal"}
        />
        {Icon ? (
          <Icon
            aria-hidden
            className={cn(
              "absolute top-1/2 right-3.5 size-4 -translate-y-1/2",
              Icon === Calendar ? "text-primary" : "text-muted-foreground",
            )}
          />
        ) : null}
      </span>
    </label>
  );
}
