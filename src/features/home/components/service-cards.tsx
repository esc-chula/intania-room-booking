import Link from "next/link";
import {
  Armchair,
  Building2,
  CarFront,
  MessagesSquare,
  Route,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { bookerType } from "@/domain/auth";
import { BUTTON_STATES } from "@/lib/interaction";
import { cn } from "@/lib/utils";

type Service = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** Missing while the service has no form: its button is disabled. */
  href?: string;
};

const ROOM_SERVICE: Service = {
  title: "สถานที่",
  description: "จองพื้นที่สำหรับกิจกรรม",
  icon: Building2,
  href: "/requests/new",
};

const SERVICES_BY_BOOKER: Record<ReturnType<typeof bookerType>, Service[]> = {
  "user-a": [ROOM_SERVICE],
  "user-b": [
    ROOM_SERVICE,
    {
      title: "ยืมอุปกรณ์",
      description: "โต๊ะ เก้าอี้ เต็นท์ และพัดลม",
      icon: Armchair,
    },
    {
      title: "ลานจอดรถ",
      description: "ขออนุญาตนำรถเข้าและใช้พื้นที่จอด",
      icon: CarFront,
    },
    {
      title: "เปลี่ยนเส้นทางการจราจร",
      description: "ประสานงานเส้นทางสำหรับกิจกรรม",
      icon: Route,
    },
    {
      title: "ติดต่อเรื่องอื่น ๆ",
      description: "สอบถามและประสานงานฝ่ายสถานที่",
      icon: MessagesSquare,
    },
  ],
};

export function ServiceCards({
  booker,
}: {
  booker: ReturnType<typeof bookerType>;
}) {
  const services = SERVICES_BY_BOOKER[booker];
  return (
    <ul
      aria-label="บริการ"
      className={cn(
        "grid gap-4",
        services.length > 1 && "md:grid-cols-2 lg:grid-cols-5",
      )}
    >
      {services.map((service) => (
        <ServiceCard key={service.title} {...service} />
      ))}
    </ul>
  );
}

function ServiceCard({ title, description, icon: Icon, href }: Service) {
  // Every card has the same button text, so its name adds the service.
  const label = `สร้างคำขอ ${title}`;
  const buttonClass = "mt-auto w-full bg-card md:w-auto md:self-end";
  return (
    <li className="flex min-w-0 flex-col gap-3.5 rounded-[10px] border bg-card p-4 md:p-5">
      <div className="flex items-start gap-3.5 lg:flex-col">
        <div className="grid size-11 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
          <Icon aria-hidden className="size-5" />
        </div>
        <div className="min-w-0 space-y-1 lg:space-y-3.5">
          <h2 className="text-base leading-6 font-semibold break-words lg:text-lg">
            {title}
          </h2>
          <p className="text-sm leading-6 break-words text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {href ? (
        <Button
          asChild
          variant="outline"
          size="lg"
          className={cn(buttonClass, BUTTON_STATES)}
        >
          <Link href={href} aria-label={label}>
            สร้างคำขอ
          </Link>
        </Button>
      ) : (
        <Button
          disabled
          variant="outline"
          size="lg"
          aria-label={label}
          className={buttonClass}
        >
          สร้างคำขอ
        </Button>
      )}
    </li>
  );
}
