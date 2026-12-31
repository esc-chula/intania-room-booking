"use client";

import { useSessionUser } from "@/features/auth/components/session-context";
import { HomeView } from "@/features/home/components/home-view";
import { NotificationsDialog } from "@/features/requests/components/notifications-dialog";
import { RecentRequests } from "@/features/requests/components/recent-requests";

export default function UserHomePage() {
  const user = useSessionUser();
  return user ? (
    <HomeView
      user={user}
      bell={<NotificationsDialog />}
      recentRequests={<RecentRequests />}
    />
  ) : null;
}
