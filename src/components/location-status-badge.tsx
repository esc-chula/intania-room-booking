import {
  Ban,
  Check,
  Clock,
  Lock,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { LOCATION_STATUS_LABELS, type LocationStatus } from "@/domain/booking";
import { cn } from "@/lib/utils";

const STYLES: Record<LocationStatus, { icon: LucideIcon; className: string }> =
  {
    vacant: {
      icon: Check,
      className: "bg-location-vacant text-location-vacant-foreground",
    },
    booked: {
      icon: Clock,
      className: "bg-location-booked text-location-booked-foreground",
    },
    restricted: {
      icon: Lock,
      className: "bg-location-restricted text-location-restricted-foreground",
    },
    unavailable: {
      icon: Ban,
      className: "bg-location-unavailable text-location-unavailable-foreground",
    },
    conflicted: {
      icon: TriangleAlert,
      className: "bg-status-conflicted text-status-conflicted-foreground",
    },
  };

export function LocationStatusBadge({ status }: { status: LocationStatus }) {
  const { icon: Icon, className } = STYLES[status];
  return (
    <Badge className={cn("h-7 gap-2", className)}>
      <Icon aria-hidden className="size-3.5" />
      {LOCATION_STATUS_LABELS[status]}
    </Badge>
  );
}
