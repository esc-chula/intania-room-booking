"use client";

import { useRef, useState, type RefObject } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { canCancel } from "@/domain/booking";
import { useCancelRequest } from "../hooks";
import { BUTTON_STATES } from "../lib/interaction";
import type { BookingRequest } from "../lib/requests";

type CancelRequestDialogProps = {
  request: BookingRequest;
  /** Gets the focus after cancelling, when the button that opened this is gone. */
  statusRef: RefObject<HTMLElement | null>;
};

// Stays mounted after the request is cancelled, so it can close itself and move
// the focus. Only its button depends on the status.
export function CancelRequestDialog({
  request,
  statusRef,
}: CancelRequestDialogProps) {
  const [open, setOpen] = useState(false);
  // A ref, not the status: the dialog can close in the same render that brings
  // the new status, and its close handler would still see the old one.
  const cancelled = useRef(false);
  const { mutate, reset, isPending, error } = useCancelRequest();

  function handleOpenChange(next: boolean) {
    if (isPending) return;
    if (next) reset();
    setOpen(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {canCancel(request.status) ? (
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="lg"
            className={`w-full bg-card md:w-auto ${BUTTON_STATES}`}
          >
            <X aria-hidden className="text-primary" />
            ยกเลิกคำขอ
          </Button>
        </DialogTrigger>
      ) : null}
      <DialogContent
        role="alertdialog"
        className="max-w-lg"
        onCloseAutoFocus={(event) => {
          if (!cancelled.current) return;
          event.preventDefault();
          statusRef.current?.focus();
        }}
      >
        <DialogHeader className="border-b-0 pb-4 md:px-6">
          <DialogTitle className="text-lg text-foreground">
            ยืนยันการยกเลิกคำขอ
          </DialogTitle>
          <DialogDescription>
            เมื่อยกเลิกแล้ว จะไม่สามารถใช้ห้องตามคำขอนี้ได้
          </DialogDescription>
        </DialogHeader>
        {error ? (
          <div
            role="alert"
            className="mx-6 mb-4 space-y-1 rounded-md bg-status-rejected p-3 text-sm text-status-rejected-foreground"
          >
            <p>ยกเลิกคำขอไม่สำเร็จ กรุณาลองอีกครั้ง</p>
            <p className="break-words">รายละเอียด: {error.message}</p>
          </div>
        ) : null}
        <DialogFooter className="flex-col-reverse gap-2 border-t-0 pt-0 pb-6 sm:flex-row md:px-6">
          <DialogClose asChild>
            <Button
              variant="outline"
              size="lg"
              className={`bg-card ${BUTTON_STATES}`}
              disabled={isPending}
            >
              กลับ
            </Button>
          </DialogClose>
          <Button
            size="lg"
            className={BUTTON_STATES}
            disabled={isPending}
            onClick={() =>
              mutate(request.id, {
                onSuccess: () => {
                  cancelled.current = true;
                  setOpen(false);
                },
              })
            }
          >
            {isPending ? "กำลังยกเลิก..." : "ยกเลิกคำขอ"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
