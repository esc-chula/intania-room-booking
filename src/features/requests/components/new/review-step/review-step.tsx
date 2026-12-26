import { Fragment } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { CheckboxList } from "@/components/checkbox-list";
import {
  DetailCard,
  DetailField,
  DetailSection,
} from "@/components/detail-card";
import { entriesOf, PATTERNS, type Draft } from "../../../lib/draft";
import { SAMPLE_ROOMS } from "../../../lib/sample-rooms";
import { entryDays } from "../details-step/booking-summary";
import { Panel } from "../panel";

/** The boxes to tick before sending. */
export const AGREEMENTS = ["terms", "pdpa"];

function Warning({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-sm bg-warning p-4 text-sm">
      <TriangleAlert
        aria-hidden
        className="size-5 shrink-0 text-warning-foreground"
      />
      <div>
        <p className="font-semibold">{title}</p>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function ReviewStep({
  draft,
  fullForm,
  agreed,
  onAgree,
}: {
  draft: Draft;
  fullForm: boolean;
  agreed: string[];
  onAgree: (agreed: string[]) => void;
}) {
  const { details } = draft;
  const pattern = PATTERNS.find((item) => item.id === draft.pattern)!.label;
  const bookings = entriesOf(draft).map((entry) => ({
    entry,
    room: SAMPLE_ROOMS.find((room) => room.id === entry.roomId)!,
  }));
  const rooms = [...new Set(bookings.map(({ room }) => room))];
  const roomNames = rooms.map((room) => room.name).join(", ");
  const lines = (...parts: string[]) => parts.filter(Boolean).join("\n");
  const remarks = lines(
    fullForm && details.lateUse ? details.lateRemark : "",
    details.remark,
  );

  return (
    <>
      <div className="flex gap-3 rounded-lg bg-secondary p-4 text-sm">
        <Info aria-hidden className="size-5 shrink-0 text-primary" />
        <div>
          <p className="font-semibold">ข้อมูลครบถ้วน พร้อมส่งคำขอ</p>
          <p>
            {pattern} • {rooms.length} ห้อง • ผู้เข้าร่วม {details.attendees} คน
            • วันที่ใช้งานผ่านเงื่อนไขการจองล่วงหน้า
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-sm border border-primary bg-secondary px-3 py-1.5 font-medium text-primary">
          {pattern}
        </span>
        <p className="text-muted-foreground">
          แก้ไขรายละเอียดได้โดยกด “ย้อนกลับ”
        </p>
      </div>

      <DetailCard title="รายละเอียดการจอง">
        {bookings.map(({ entry, room }, index) => (
          <Fragment key={index}>
            <DetailSection>
              <DetailField label="สถานที่" wide>
                {room.name} • ชั้น {room.floor}
              </DetailField>
            </DetailSection>
            <DetailSection>
              <DetailField label="วันที่ใช้งาน">
                {entryDays(entry, draft)}
              </DetailField>
              <DetailField label="เวลาที่ใช้งาน">
                {entry.start} – {entry.end} น.
              </DetailField>
            </DetailSection>
          </Fragment>
        ))}
        <DetailSection title="รายละเอียดเพิ่มเติม">
          <DetailField label="ประเภทผู้จอง">{details.organisation}</DetailField>
          <DetailField label="วัตถุประสงค์ในการใช้">
            {details.purpose}
          </DetailField>
          <DetailField label="ชื่อหน่วยงาน/โครงการ">
            {details.activity}
          </DetailField>
          <DetailField label="รหัสโครงการ (ถ้ามี)">
            {fullForm ? details.projectCode : ""}
          </DetailField>
        </DetailSection>
        <DetailSection title="ข้อมูลผู้จอง">
          <DetailField label="คำนำหน้า">{details.title}</DetailField>
          <DetailField label="ชื่อ นามสกุล">
            {details.firstName} {details.lastName}
          </DetailField>
          <DetailField label="รหัสนิสิต">{details.studentId}</DetailField>
          <DetailField label="ชั้นปี">{details.year}</DetailField>
          <DetailField label="ภาค (Department)">
            {details.department}
          </DetailField>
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
            {details.equipment.join(", ")}
          </DetailField>
          <DetailField label="หมายเหตุ" wide>
            {details.equipmentRemark ? (
              <p className="whitespace-pre-line">{details.equipmentRemark}</p>
            ) : (
              ""
            )}
          </DetailField>
        </DetailSection>
        <DetailSection>
          <DetailField label="รายละเอียดอื่น ๆ" wide>
            <p className="whitespace-pre-line">{remarks || "—"}</p>
          </DetailField>
        </DetailSection>
      </DetailCard>

      <Panel
        title="ข้อตกลงการใช้สถานที่"
        description="โปรดอ่านเงื่อนไขก่อนยืนยันการจอง"
      >
        <Warning
          title="หากจองแล้วไม่ใช้ห้อง ถือเป็นการกระทำผิด"
          text="เมื่อกระทำผิดครบ 3 ครั้ง จะถูกระงับการใช้สถานที่ หากไม่สามารถใช้ห้องได้ ให้ยกเลิกคำขอล่วงหน้าและแจ้งฝ่ายสถานที่"
        />
        {rooms.map((room) =>
          room.terms ? (
            <Warning
              key={room.id}
              title={`เงื่อนไขเฉพาะห้อง ${room.name}`}
              text={room.terms}
            />
          ) : null,
        )}
        <CheckboxList
          options={[
            {
              value: "terms",
              label: `ฉันรับทราบและยอมรับเงื่อนไขการใช้ห้อง ${roomNames}`,
            },
            {
              value: "pdpa",
              label:
                "ฉันยินยอมให้ใช้ข้อมูลส่วนบุคคลเพื่อดำเนินการจองและแจ้งผล ตามประกาศความเป็นส่วนตัว (PDPA)",
            },
          ]}
          value={agreed}
          onChange={onAgree}
          showClear={false}
          className="[&_[data-state=checked]]:border-primary [&_[data-state=checked]]:bg-primary"
        />
        <p className="text-xs text-muted-foreground">
          ระบบใช้ข้อมูลเพื่อพิจารณาคำขอและติดต่อผู้จองเท่านั้น
        </p>
      </Panel>
    </>
  );
}
