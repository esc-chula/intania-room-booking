import {
  Ban,
  Check,
  Clock,
  Lock,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import {
  BOOKING_STATUS_LABELS,
  LOCATION_STATUS_LABELS,
  type BookingStatus,
  type LocationStatus,
} from "@/domain/booking";
import { cn } from "@/lib/utils";

export type BadgeStatus = BookingStatus | "conflicted";

export const STATUS_STYLES: Record<BadgeStatus, string> = {
  pending: "bg-status-pending text-status-pending-foreground",
  approved: "bg-status-approved text-status-approved-foreground",
  rejected: "bg-status-rejected text-status-rejected-foreground",
  cancelled: "bg-status-cancelled text-status-cancelled-foreground",
  conflicted: "bg-status-conflicted text-status-conflicted-foreground",
};

export const STATUS_LABELS: Record<BadgeStatus, string> = {
  ...BOOKING_STATUS_LABELS,
  conflicted: "จองซ้อน",
};

// The pill shared by booking and room statuses.
const PILL =
  "inline-flex items-center rounded-full px-3 text-xs font-medium whitespace-nowrap";

export function StatusBadge({
  status,
  className,
}: {
  status: BadgeStatus;
  className?: string;
}) {
  return (
    <span className={cn(PILL, "py-0.5", STATUS_STYLES[status], className)}>
      {STATUS_LABELS[status]}
    </span>
  );
}

const LOCATION_STYLES: Record<
  LocationStatus,
  { icon: LucideIcon; className: string }
> = {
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

/** A room's state in the request form, with an icon so colour is not alone. */
export function LocationStatusBadge({ status }: { status: LocationStatus }) {
  const { icon: Icon, className } = LOCATION_STYLES[status];
  return (
    <span className={cn(PILL, "h-7 gap-2", className)}>
      <Icon aria-hidden className="size-3.5" />
      {LOCATION_STATUS_LABELS[status]}
    </span>
  );
}
