"use client";

import { Fragment, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import {
  DetailCard,
  DetailField,
  DetailSection,
} from "@/components/detail-card";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { toRequesterStatus, type RequesterStatus } from "@/domain/booking";
import { useRequest } from "../hooks";
import { formatTimes } from "../lib/format";
import { BUTTON_STATES } from "../lib/interaction";
import type { BookingRequest } from "../lib/requests";
import { CancelRequestDialog } from "./cancel-request-dialog";
import { RequestTimeline } from "./request-timeline";
import { SlotDates } from "./slot-dates";

// A rejected request reads as cancelled here too (open question 5).
const STATUS_MESSAGES: Record<
  RequesterStatus,
  { title: string; description: string }
> = {
  pending: {
    title: "เจ้าหน้าที่กำลังตรวจสอบคำขอของคุณ",
    description: "จะแจ้งผลผ่านระบบและอีเมลเมื่อพิจารณาเรียบร้อยแล้ว",
  },
  approved: {
    title: "คำขอได้รับอนุมัติ",
    description: "ตรวจสอบห้อง วันเวลา และเงื่อนไขก่อนเข้าใช้ห้อง",
  },
  cancelled: {
    title: "คำขอถูกยกเลิก",
    description:
      "ไม่สามารถใช้ห้องตามคำขอนี้ได้ หากยังต้องการห้อง ให้ค้นหาช่วงเวลาใหม่",
  },
};

export function RequestDetailView({ requestId }: { requestId: string }) {
  const { data: request, error, refetch } = useRequest(requestId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row-reverse md:items-center md:justify-between">
        <Button
          asChild
          variant="outline"
          size="lg"
          className={`self-start bg-card md:self-auto ${BUTTON_STATES}`}
        >
          <Link href="/requests">
            <ArrowLeft aria-hidden className="text-primary" />
            กลับสู่ประวัติคำขอ
          </Link>
        </Button>
        {request && !error ? (
          <p className="min-w-0 text-base break-words text-muted-foreground lg:text-sm">
            {request.title} • ส่งคำขอเมื่อ {request.submittedAt} เวลา{" "}
            {request.submittedTime} น.
          </p>
        ) : null}
      </div>
      {error ? (
        <div
          role="alert"
          className="space-y-3 rounded-md border border-destructive/30 bg-status-rejected p-4 text-status-rejected-foreground"
        >
          <p>โหลดรายละเอียดคำขอไม่สำเร็จ</p>
          <p className="text-sm break-words">รายละเอียด: {error.message}</p>
          <Button
            variant="outline"
            className={BUTTON_STATES}
            onClick={() => void refetch()}
          >
            ลองอีกครั้ง
          </Button>
        </div>
      ) : request === undefined ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          กำลังโหลด...
        </p>
      ) : request === null ? (
        <div className="space-y-1 py-12 text-center">
          <h2 className="text-xl font-semibold">ไม่พบคำขอนี้</h2>
          <p className="text-muted-foreground">
            ตรวจสอบรหัสคำขอ หรือเลือกคำขอจากประวัติคำขอ
          </p>
        </div>
      ) : (
        <RequestDetail request={request} />
      )}
    </div>
  );
}

function RequestDetail({ request }: { request: BookingRequest }) {
  const status = toRequesterStatus(request.status);
  return (
    <>
      <StatusCard request={request} />
      <RequestTimeline request={request} />
      <BookingDetails request={request} />
      {status === "pending" ? (
        <aside className="flex gap-3 rounded-md bg-secondary p-4 text-base lg:text-sm">
          <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="min-w-0 space-y-1">
            <p className="font-semibold">คำขอนี้ยังไม่อนุมัติให้ใช้ห้อง</p>
            <p>
              โปรดรอผลการพิจารณาก่อนใช้สถานที่ หากไม่สามารถใช้ห้องได้ สามารถกด
              “ยกเลิกคำขอ” และยืนยันการยกเลิกได้
            </p>
          </div>
        </aside>
      ) : null}
    </>
  );
}

function StatusCard({ request }: { request: BookingRequest }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const status = toRequesterStatus(request.status);
  const { title, description } = STATUS_MESSAGES[status];

  return (
    <section
      aria-labelledby="request-status"
      className="flex flex-col gap-4 rounded-[10px] border bg-card p-4 md:flex-row md:items-center md:justify-between md:p-6"
    >
      <div className="min-w-0 space-y-2">
        <StatusBadge status={status} className="px-3 py-1 text-sm" />
        <h2
          id="request-status"
          ref={headingRef}
          tabIndex={-1}
          className="text-base leading-6 font-semibold outline-none"
        >
          {title}
        </h2>
        <p className="text-base text-muted-foreground lg:text-sm">
          {description}
        </p>
      </div>
      {status === "cancelled" ? (
        <Button
          asChild
          size="lg"
          className={`w-full md:w-auto ${BUTTON_STATES}`}
        >
          <Link href="/availability">ค้นหาห้องว่าง</Link>
        </Button>
      ) : null}
      <CancelRequestDialog request={request} statusRef={headingRef} />
    </section>
  );
}

// The user's version of the booking card. BookingInformation is the OS one: it
// has other fields and names the requester first.
function BookingDetails({ request }: { request: BookingRequest }) {
  const { details } = request;
  return (
    <DetailCard title="รายละเอียดการจอง">
      {request.slots.map((slot, index) => (
        <Fragment key={index}>
          <DetailSection>
            <DetailField label="สถานที่" wide>
              {slot.location}
            </DetailField>
          </DetailSection>
          <DetailSection>
            <DetailField label="วันที่ใช้งาน">
              <SlotDates slot={slot} />
            </DetailField>
            <DetailField label="เวลาที่ใช้งาน">{formatTimes(slot)}</DetailField>
          </DetailSection>
        </Fragment>
      ))}
      <DetailSection title="รายละเอียดเพิ่มเติม">
        <DetailField label="ประเภทผู้จอง">{details.requesterType}</DetailField>
        <DetailField label="วัตถุประสงค์ในการใช้">
          {details.purpose}
        </DetailField>
        <DetailField label="ชื่อหน่วยงาน/โครงการ">{request.title}</DetailField>
        <DetailField label="รหัสโครงการ (ถ้ามี)">
          {details.projectCode}
        </DetailField>
      </DetailSection>
      <DetailSection title="ข้อมูลผู้จอง">
        <DetailField label="คำนำหน้า">{details.namePrefix}</DetailField>
        <DetailField label="ชื่อ นามสกุล">{details.requesterName}</DetailField>
        <DetailField label="รหัสนิสิต">{details.studentId}</DetailField>
        <DetailField label="ชั้นปี">{details.yearLevel}</DetailField>
        <DetailField label="ภาค (Department)">{details.department}</DetailField>
        <DetailField label="กรุ๊ป (Group)">{details.group}</DetailField>
        <DetailField label="เบอร์โทรศัพท์">{details.phone}</DetailField>
        <DetailField label="email">{details.email}</DetailField>
        <DetailField label="ID Line (ถ้ามี)">{details.lineId}</DetailField>
        <DetailField label="ชื่อ - นามสกุล (ภาษาอังกฤษ)">
          {details.englishName}
        </DetailField>
      </DetailSection>
      <DetailSection>
        <DetailField label="รายการขอใช้อุปกรณ์ภายในห้อง" wide>
          {details.equipment}
        </DetailField>
      </DetailSection>
      <DetailSection>
        <DetailField label="รายละเอียดอื่น ๆ" wide>
          {details.otherDetails}
        </DetailField>
      </DetailSection>
    </DetailCard>
  );
}
