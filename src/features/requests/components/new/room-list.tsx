import { LocationStatusBadge } from "@/components/location-status-badge";
import { Button } from "@/components/ui/button";
import type { LocationStatus } from "@/domain/booking";
import { cn } from "@/lib/utils";
import type { Room } from "../../lib/sample-rooms";

const HINTS: Record<LocationStatus, string> = {
  vacant: "เลือกห้องเพื่อทำคำขอต่อได้",
  booked: "ห้องถูกจองในช่วงเวลาที่เลือก",
  restricted: "บัญชีของคุณไม่มีสิทธิ์จองห้องนี้",
  unavailable: "ห้องไม่เปิดให้จองในช่วงนี้",
  conflicted: "มีคำขอจองซ้อนกัน",
};

export function RoomList({
  rooms,
  selectedIds,
  viewedId,
  onView,
  onToggle,
}: {
  rooms: Room[];
  selectedIds: string[];
  viewedId?: string;
  onView: (room: Room) => void;
  onToggle: (room: Room) => void;
}) {
  const vacant = rooms.filter((room) => room.status === "vacant").length;

  return (
    <section className="min-w-0 space-y-5">
      <h2 className="text-xl font-semibold text-heading">
        ห้องที่เลือกจองได้ ({vacant} ห้อง)
      </h2>
      {rooms.length === 0 ? (
        <p className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
          ไม่พบห้องที่ตรงกับตัวกรอง
        </p>
      ) : (
        <ul className="space-y-2">
          {rooms.map((room) => {
            const selected = selectedIds.includes(room.id);
            return (
              <li
                key={room.id}
                className={cn(
                  "relative grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center lg:grid-cols-[minmax(0,1fr)_300px_auto]",
                  // The border marks the room whose details are open, not a chosen one.
                  room.id === viewedId && "border-selected",
                )}
              >
                <button
                  type="button"
                  aria-label={`ดูรายละเอียด ${room.name}`}
                  aria-current={room.id === viewedId || undefined}
                  onClick={() => onView(room)}
                  // The pseudo-element makes the whole card open the details.
                  className="min-h-11 rounded-md text-left outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
                >
                  <span className="block text-lg leading-7 font-semibold">
                    {room.name}
                  </span>
                  <span className="mt-1 block text-xs text-subtle-foreground">
                    {room.building} ชั้น {room.floor} • {room.capacity} คน
                  </span>
                </button>
                <div className="flex flex-col items-start gap-1.5">
                  <LocationStatusBadge status={room.status} />
                  <p className="text-xs text-subtle-foreground">
                    {HINTS[room.status]}
                  </p>
                </div>
                <Button
                  variant={selected ? "outline" : "default"}
                  disabled={room.status !== "vacant"}
                  onClick={() => onToggle(room)}
                  className={cn(
                    "relative z-10 rounded-sm lg:h-11 lg:w-[117px]",
                    room.status !== "vacant" &&
                      "border bg-location-unavailable text-location-unavailable-foreground disabled:opacity-100",
                    selected && "bg-card text-primary shadow-none dark:bg-card",
                  )}
                >
                  {room.status !== "vacant"
                    ? "เลือกไม่ได้"
                    : selected
                      ? "ยกเลิก"
                      : "เลือกห้อง"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
