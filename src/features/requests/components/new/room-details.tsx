import Image from "next/image";
import { Info, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Room } from "../../lib/sample-rooms";
import { Panel } from "./panel";

export function RoomDetails({
  room,
  onSelect,
}: {
  room?: Room;
  onSelect: (room: Room) => void;
}) {
  return (
    <Panel title="รายละเอียดห้อง" className="space-y-5 self-start">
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
            sizes="(min-width: 1024px) 352px, 100vw"
            className="aspect-[352/190] w-full rounded-md object-cover"
          />
          <h3 className="font-semibold">{room.name}</h3>
          <p className="text-sm text-caption">
            {room.building} ชั้น {room.floor}
          </p>
          <p className="flex items-center gap-5 text-sm">
            <Users aria-hidden className="size-5 shrink-0 text-primary" />
            รองรับ {room.capacity} คน
            {room.airConditioned ? " • ห้องปรับอากาศ" : ""}
          </p>
          <p className="text-sm">{room.equipment.join(" • ")}</p>
          {room.notice ? (
            <div className="flex gap-3 rounded-sm bg-secondary p-4 text-sm leading-[22px]">
              <Info aria-hidden className="size-4.5 shrink-0 text-primary" />
              <div>
                <p className="font-semibold">เงื่อนไขการเข้าห้อง</p>
                <p className="break-words">{room.notice}</p>
              </div>
            </div>
          ) : null}
          <Button
            disabled={room.status !== "vacant"}
            onClick={() => onSelect(room)}
            className="gap-2.5 rounded-sm px-6 has-[>svg]:px-6 lg:h-11"
          >
            <Plus aria-hidden />
            เพิ่มห้องนี้ในรายการจอง
          </Button>
        </>
      )}
    </Panel>
  );
}
