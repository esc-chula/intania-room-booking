import type { ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { bookerType, type SessionUser } from "@/domain/auth";
import { RoomSearchPlaceholder } from "./room-search-placeholder";
import { ServiceCards } from "./service-cards";

const HEADER_CONTEXT = {
  "user-a": "ระบบจองห้อง • คณะวิศวกรรมศาสตร์",
  "user-b": "บริการฝ่ายสถานที่ • กวศ. 69",
};

type HomeViewProps = {
  user: SessionUser;
  // The page passes these in, because they belong to the requests feature.
  bell: ReactNode;
  recentRequests: ReactNode;
};

export function HomeView({ user, bell, recentRequests }: HomeViewProps) {
  const booker = bookerType(user.role);

  return (
    <div className="space-y-6">
      <PageHeader
        title="หน้าหลัก"
        context={HEADER_CONTEXT[booker]}
        bell={bell}
      />
      <ServiceCards booker={booker} />
      {recentRequests}
      <RoomSearchPlaceholder />
    </div>
  );
}
