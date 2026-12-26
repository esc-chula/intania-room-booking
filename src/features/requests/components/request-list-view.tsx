"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRequests } from "../hooks";
import { BUTTON_STATES } from "../lib/interaction";
import {
  DEFAULT_REQUEST_QUERY,
  PAGE_SIZE,
  type RequestPage,
  type RequestQuery,
} from "../lib/requests";
import { Pagination } from "./pagination";
import { RequestFilters, SORT_LABELS } from "./request-filters";
import { RequestCards, RequestTable } from "./request-table";

export function RequestListView() {
  const [query, setQuery] = useState(DEFAULT_REQUEST_QUERY);
  const { data, error, refetch } = useRequests(query);

  // A changed filter starts again from the first page.
  const update = (change: Partial<RequestQuery>) =>
    setQuery((current) => ({ ...current, page: 1, ...change }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-base text-muted-foreground lg:text-sm">
          ติดตามสถานะ ดูรายละเอียด และจัดการรายการจองของคุณ
        </p>
        <Button asChild size="lg" className={BUTTON_STATES}>
          <Link href="/requests/new">
            <Plus aria-hidden />
            สร้างคำขอใหม่
          </Link>
        </Button>
      </div>
      <RequestFilters
        query={query}
        onChange={update}
        counts={data?.counts}
        months={data?.months ?? []}
      />
      <RequestResults
        data={data}
        error={error}
        query={query}
        onRetry={() => void refetch()}
        onPageChange={(page) => update({ page })}
        onClearFilters={() =>
          setQuery({ ...DEFAULT_REQUEST_QUERY, sort: query.sort })
        }
      />
    </div>
  );
}

type RequestResultsProps = {
  /** Undefined while the first page loads. */
  data?: RequestPage;
  error: Error | null;
  query: RequestQuery;
  onRetry: () => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
};

export function RequestResults({
  data,
  error,
  query,
  onRetry,
  onPageChange,
  onClearFilters,
}: RequestResultsProps) {
  return (
    <section
      aria-labelledby="request-results"
      className="space-y-5 md:rounded-[10px] md:border md:bg-card md:p-6"
    >
      <div className="space-y-1">
        <h2 id="request-results" className="text-xl font-semibold">
          รายการคำขอของฉัน
        </h2>
        {data && !error ? (
          <p role="status" className="text-sm text-muted-foreground">
            แสดง {data.total} รายการ • เรียงตาม{SORT_LABELS[query.sort]}
          </p>
        ) : null}
      </div>
      <ResultsBody
        data={data}
        error={error}
        query={query}
        onRetry={onRetry}
        onPageChange={onPageChange}
        onClearFilters={onClearFilters}
      />
    </section>
  );
}

function ResultsBody({
  data,
  error,
  query,
  onRetry,
  onPageChange,
  onClearFilters,
}: RequestResultsProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="space-y-3 rounded-md border border-destructive/30 bg-status-rejected p-4 text-status-rejected-foreground"
      >
        <p>โหลดประวัติคำขอไม่สำเร็จ</p>
        <p className="text-sm break-words">รายละเอียด: {error.message}</p>
        <Button variant="outline" className={BUTTON_STATES} onClick={onRetry}>
          ลองอีกครั้ง
        </Button>
      </div>
    );
  }
  if (!data) {
    return (
      <p role="status" className="py-12 text-center text-muted-foreground">
        กำลังโหลด...
      </p>
    );
  }
  if (data.total === 0) {
    const filtered =
      query.search.trim() !== "" ||
      query.statuses.length > 0 ||
      query.month !== "" ||
      query.type !== "";
    return (
      <div className="space-y-4 py-12 text-center text-muted-foreground">
        <p>{filtered ? "ไม่พบคำขอที่ตรงกับตัวกรอง" : "คุณยังไม่มีคำขอ"}</p>
        {filtered ? (
          <Button
            variant="outline"
            className={BUTTON_STATES}
            onClick={onClearFilters}
          >
            ล้างตัวกรองทั้งหมด
          </Button>
        ) : null}
      </div>
    );
  }

  const start = (data.page - 1) * PAGE_SIZE + 1;
  return (
    <>
      <div className="md:hidden">
        <RequestCards requests={data.items} />
      </div>
      <div className="hidden md:block">
        <RequestTable requests={data.items} />
      </div>
      <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between">
        <p className="text-sm text-muted-foreground">
          แสดง {start}–{start + data.items.length - 1} จาก {data.total} รายการ
        </p>
        <Pagination
          page={data.page}
          pageCount={data.pageCount}
          onChange={onPageChange}
        />
      </div>
    </>
  );
}
