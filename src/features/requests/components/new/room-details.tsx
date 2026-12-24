import Image from "next/image";
import { Info, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Room } from "../../lib/sample-rooms";
import { Panel } from "./panel";

export function RoomDetails({
  room,
  selected,
  onSelect,
}: {
  room?: Room;
  selected: boolean;
  onSelect: (room: Room) => void;
}) {
  return (
    <Panel title="รายละเอียดห้อง" className="self-start">
      {!room ? (
        <p className="text-sm text-muted-foreground">
          กดที่ชื่อห้องเพื่อดูรายละเอียด
        </p>
      ) : (
        <>
          {/* The photo from the design file, until rooms have their own. */}
          <Image
            src="/sample-room.jpg"
            alt=""
            width={1376}
            height={768}
            sizes="(min-width: 1024px) 388px, 100vw"
            className="aspect-video w-full rounded-lg object-cover"
          />
          <div>
            <h3 className="font-semibold">{room.name}</h3>
            <p className="text-sm text-muted-foreground">
              {room.building} ชั้น {room.floor}
            </p>
          </div>
          <p className="flex items-center gap-2 text-sm">
            <Users aria-hidden className="size-4 shrink-0 text-primary" />
            รองรับ {room.capacity} คน
            {room.airConditioned ? " • ห้องปรับอากาศ" : ""}
          </p>
          <p className="text-sm">{room.equipment.join(" • ")}</p>
          {room.notice ? (
            <div className="flex gap-3 rounded-lg bg-secondary p-3 text-sm">
              <Info aria-hidden className="size-4 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">เงื่อนไขการเข้าห้อง</p>
                <p className="break-words">{room.notice}</p>
              </div>
            </div>
          ) : null}
          <Button
            disabled={selected || room.status !== "vacant"}
            onClick={() => onSelect(room)}
          >
            <Plus aria-hidden />
            {selected ? "อยู่ในรายการจองแล้ว" : "เพิ่มห้องนี้ในรายการจอง"}
          </Button>
        </>
      )}
    </Panel>
  );
}
