"use client";

import Link from "next/link";
import { BellButton } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/status-badge";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  SAMPLE_NOTIFICATIONS,
  type RequestNotification,
} from "../lib/sample-notifications";

const TITLES: Record<RequestNotification["status"], (id: string) => string> = {
  approved: (id) => `คำขอ ${id} ได้รับอนุมัติ`,
  cancelled: (id) => `คำขอ ${id} ถูกยกเลิก`,
};

export function NotificationsDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <BellButton />
      </DialogTrigger>
      {/* 1188px in the 1920px frame, and the same share of a smaller desktop. */}
      <DialogContent className="lg:max-w-[min(1188px,62vw)]">
        <DialogHeader className="space-y-1 border-b-0 pb-0 md:px-6">
          <DialogTitle className="text-xl text-foreground">
            การแจ้งเตือน
          </DialogTitle>
          <DialogDescription>อัปเดตสถานะคำขอของคุณ</DialogDescription>
        </DialogHeader>
        <DialogBody className="py-5 md:px-6">
          <ul className="divide-y">
            {SAMPLE_NOTIFICATIONS.map((notification) => (
              <Item key={notification.requestId} {...notification} />
            ))}
          </ul>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}

function Item({ requestId, status, detail, time }: RequestNotification) {
  return (
    <li className="space-y-2 py-5 first:pt-0 last:pb-0">
      <StatusBadge status={status} />
      <h3 className="text-base leading-6 font-semibold break-words">
        {TITLES[status](requestId)}
      </h3>
      <p className="text-sm leading-6 break-words text-muted-foreground">
        {detail}
      </p>
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <span>{time}</span>
        <span aria-hidden>•</span>
        <DialogClose asChild>
          <Link
            href={`/requests/${requestId}`}
            aria-label={`ดูรายละเอียดคำขอ ${requestId}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-md text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            ดูรายละเอียด <span aria-hidden>→</span>
          </Link>
        </DialogClose>
      </p>
    </li>
  );
}
