"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { RequestCards, RequestTable } from "./request-table";
import { useRequests } from "../hooks";
import { BUTTON_STATES } from "@/lib/interaction";
import { DEFAULT_REQUEST_QUERY } from "../lib/requests";

const RECENT_COUNT = 3;

export function RecentRequests() {
  // The list screen's first page, newest first, so both share one cached answer.
  const { data, error, refetch } = useRequests(DEFAULT_REQUEST_QUERY);
  const recent = data?.items.slice(0, RECENT_COUNT) ?? [];

  return (
    <section
      aria-labelledby="recent-requests"
      className="space-y-5 md:rounded-[10px] md:border md:bg-card md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="recent-requests" className="text-xl font-semibold">
          รายการจองล่าสุด
        </h2>
        <Button
          asChild
          variant="outline"
          size="lg"
          className={`bg-card ${BUTTON_STATES}`}
        >
          <Link href="/requests">ดูประวัติคำขอทั้งหมด</Link>
        </Button>
      </div>
      {error ? (
        <div
          role="alert"
          className="space-y-3 rounded-md border border-destructive/30 bg-status-rejected p-4 text-status-rejected-foreground"
        >
          <p>โหลดรายการจองล่าสุดไม่สำเร็จ</p>
          <p className="text-sm break-words">รายละเอียด: {error.message}</p>
          <Button
            variant="outline"
            className={BUTTON_STATES}
            onClick={() => void refetch()}
          >
            ลองอีกครั้ง
          </Button>
        </div>
      ) : !data ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          กำลังโหลด...
        </p>
      ) : recent.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          คุณยังไม่มีคำขอ
        </p>
      ) : (
        <>
          <div className="md:hidden">
            <RequestCards requests={recent} />
          </div>
          <div className="hidden md:block">
            <RequestTable requests={recent} />
          </div>
        </>
      )}
    </section>
  );
}
