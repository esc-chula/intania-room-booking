"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SessionUser } from "@/domain/auth";
import { earliestBookingDate } from "@/domain/booking-rules";
import { todayInBangkok } from "@/lib/dates";
import { detailsError } from "../../lib/details";
import {
  emptyDraft,
  loadDraft,
  roomStepError,
  saveDraft,
  type Draft,
} from "../../lib/draft";
import { DetailsStep } from "./details-step/details-step";
import { AGREEMENTS, ReviewStep } from "./review-step/review-step";
import { RoomStep } from "./room-step/room-step";
import { STEPS, Stepper } from "./stepper";

const ROOM_HEADER = {
  title: "สร้างคำขอใหม่",
  text: "เลือกห้องและช่วงเวลาที่ต้องการใช้งาน จากนั้นกรอกข้อมูลผู้จอง",
};
const DETAILS_HEADER = {
  title: "กรอกรายละเอียด",
  text: "ข้อมูลจากบัญชีของคุณถูกกรอกให้แล้ว โปรดตรวจสอบก่อนดำเนินการต่อ",
};

const REVIEW_HEADER = {
  title: "ตรวจสอบข้อมูลก่อนส่งคำขอ",
  text: "โปรดตรวจสอบรายละเอียดให้ครบถ้วน การส่งคำขอยังไม่ถือเป็นการอนุมัติการใช้ห้อง",
};

export function NewRequestForm({ user }: { user: SessionUser }) {
  // User A has the short form. User B has the full one, which ADMIN previews.
  const fullForm = user.role !== "USER_A";
  const [today] = useState(() => todayInBangkok());
  // Read after mount: the server has no sessionStorage.
  const [draft, setDraft] = useState<Draft | null>(null);

  // Not saved: agreeing is done again each time the review is opened.
  const [agreed, setAgreed] = useState<string[]>([]);
  const [sendTried, setSendTried] = useState(false);

  useEffect(() => {
    setDraft(
      loadDraft(user.id) ??
        emptyDraft(earliestBookingDate(todayInBangkok()), user),
    );
  }, [user]);
  useEffect(() => {
    if (draft) saveDraft(draft);
  }, [draft]);

  if (!draft) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        กำลังโหลด...
      </p>
    );
  }

  // Why each step is incomplete.
  const errors = [
    roomStepError(draft, today),
    detailsError(draft.details, fullForm),
    null,
  ];
  const firstIncomplete = errors.findIndex((error) => error !== null);
  const reachable = firstIncomplete === -1 ? STEPS.length - 1 : firstIncomplete;
  // A saved step can stop being reachable, for example when its date passes.
  const step = Math.min(draft.step, reachable);
  // Stay where the form was sent back to. Keeping the old number would jump
  // forward by itself as soon as the last missing answer is typed.
  if (step !== draft.step) setDraft({ ...draft, step });
  const header = [ROOM_HEADER, DETAILS_HEADER, REVIEW_HEADER][step]!;
  const roomNextLabel = fullForm
    ? "ถัดไป: เลือกอุปกรณ์"
    : "ถัดไป: ข้อมูลผู้จอง";
  const goTo = (next: number) => {
    setDraft({ ...draft, step: next });
    setAgreed([]);
    setSendTried(false);
    window.scrollTo({ top: 0 });
  };

  return (
    <div
      className={cn(
        "space-y-4 lg:space-y-6",
        "[&_button:not(:disabled)]:cursor-pointer [&_label[for]]:cursor-pointer",
      )}
    >
      <header className="space-y-1.5">
        {step === 0 ? (
          <p className="text-[13px] font-medium text-primary">การจองห้อง</p>
        ) : null}
        <h1 className="text-2xl font-semibold text-strong md:text-3xl">
          {header.title}
        </h1>
        <p className="text-sm font-normal text-muted-foreground">
          {header.text}
        </p>
      </header>

      <Stepper current={step} reachable={reachable} onSelect={goTo} />

      {step === 0 ? (
        <RoomStep draft={draft} today={today} onChange={setDraft} />
      ) : step === 1 ? (
        <DetailsStep draft={draft} fullForm={fullForm} onChange={setDraft} />
      ) : (
        <ReviewStep
          draft={draft}
          fullForm={fullForm}
          agreed={agreed}
          onAgree={setAgreed}
        />
      )}

      <div className="sticky bottom-0 -mx-4 border-t bg-background px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:border-0 lg:p-0">
        {sendTried ? (
          <p role="alert" className="mb-2 text-right text-sm text-primary">
            ยังส่งคำขอไม่ได้ เพราะระบบรับคำขอยังไม่เชื่อมต่อ
            คำตอบของคุณยังอยู่ในแบบฟอร์ม
          </p>
        ) : null}
        <div className="flex justify-between gap-2">
          {step === 0 ? (
            <Button asChild variant="outline" className="bg-card lg:h-11">
              <Link href="/home">
                <ArrowLeft aria-hidden />
                ย้อนกลับ
              </Link>
            </Button>
          ) : (
            <Button
              variant="outline"
              className="bg-card lg:h-11"
              onClick={() => goTo(step - 1)}
            >
              <ArrowLeft aria-hidden />
              ย้อนกลับ
            </Button>
          )}
          {step < STEPS.length - 1 ? (
            <Button
              disabled={errors[step] !== null}
              onClick={() => goTo(step + 1)}
              className="lg:h-11"
            >
              {step === 0 ? roomNextLabel : "ถัดไป"}
              <ArrowRight aria-hidden />
            </Button>
          ) : (
            <Button
              disabled={agreed.length < AGREEMENTS.length}
              onClick={() => setSendTried(true)}
              className="lg:h-11"
            >
              ยืนยันและส่งคำขอ
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
