import { useId } from "react";
import { Info, TriangleAlert } from "lucide-react";
import { CheckboxList } from "@/components/checkbox-list";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { projectCodeError } from "@/domain/booking-rules";
import {
  attendeesError,
  FULL_ORGANISATIONS,
  ROOM_EQUIPMENT,
  SHORT_ORGANISATIONS,
  type Details,
} from "../../../lib/details";
import type { Draft } from "../../../lib/draft";
import { Panel } from "../panel";
import { ToggleChip } from "../toggle-chip";
import { BookerPanel } from "./booker-panel";
import { BookingSummary } from "./booking-summary";

const CHECKED_CLASS =
  "data-[state=checked]:border-primary data-[state=checked]:bg-primary";

export function DetailsStep({
  draft,
  fullForm,
  onChange,
}: {
  draft: Draft;
  /** The User B form, which asks for a project code and late use. */
  fullForm: boolean;
  onChange: (draft: Draft) => void;
}) {
  const lateUseId = useId();
  const value = draft.details;
  const set = (changes: Partial<Details>) =>
    onChange({ ...draft, details: { ...value, ...changes } });
  const organisations = fullForm ? FULL_ORGANISATIONS : SHORT_ORGANISATIONS;

  return (
    <>
      <BookingSummary draft={draft} fullForm={fullForm} />

      <Panel title="หน่วยงานและกิจกรรม">
        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium">เลือกหน่วยงาน *</legend>
          <div className="flex flex-wrap gap-2">
            {organisations.map((item) => (
              <ToggleChip
                key={item}
                pressed={item === value.organisation}
                onClick={() => set({ organisation: item })}
                className="bg-background"
              >
                {item}
              </ToggleChip>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 md:grid-cols-[minmax(0,4fr)_minmax(0,3fr)]">
          <Input
            label={fullForm ? "ชื่อโครงการ" : "ชื่อกิจกรรม"}
            required
            wrapperClassName={fullForm ? undefined : "md:col-span-2"}
            value={value.activity}
            onChange={(event) => set({ activity: event.target.value })}
          />
          {fullForm ? (
            <Input
              label="รหัสโครงการ"
              required
              inputMode="numeric"
              hint="สำหรับ โครงการ / ESC69 / ชมรม • รหัสโครงการต้องลงท้ายด้วย 21"
              value={value.projectCode}
              error={
                value.projectCode ? projectCodeError(value.projectCode) : null
              }
              onChange={(event) => set({ projectCode: event.target.value })}
            />
          ) : null}
          <Input
            label="วัตถุประสงค์ในการใช้"
            required
            value={value.purpose}
            onChange={(event) => set({ purpose: event.target.value })}
          />
          <Input
            label="จำนวนผู้เข้าร่วม"
            required
            inputMode="numeric"
            suffix="คน"
            value={value.attendees}
            error={value.attendees ? attendeesError(value.attendees) : null}
            onChange={(event) => set({ attendees: event.target.value })}
          />
        </div>
        {fullForm ? (
          <div className="flex gap-3 rounded-sm bg-secondary p-4 text-sm">
            <Info aria-hidden className="size-5 shrink-0 text-primary" />
            <div>
              <p className="font-semibold">
                ชื่อที่กรอกต้องตรงกับชื่อในใบเปิดโครงการ
              </p>
              <p>โปรดใช้ชื่อ–นามสกุลของผู้รับผิดชอบตามเอกสารเปิดโครงการ</p>
            </div>
          </div>
        ) : null}
      </Panel>

      <BookerPanel value={value} onChange={set} />

      {fullForm ? (
        <Panel title="ขออนุญาตใช้สถานที่เกินเวลาที่กำหนด">
          <div className="flex min-h-11 items-center gap-3 lg:min-h-0">
            <Checkbox
              id={lateUseId}
              checked={value.lateUse}
              onCheckedChange={(checked) => set({ lateUse: checked === true })}
              className={CHECKED_CLASS}
            />
            <label
              htmlFor={lateUseId}
              className="flex flex-1 items-center self-stretch text-sm"
            >
              ต้องการใช้สถานที่เกินเวลาที่กำหนด
            </label>
          </div>
          {value.lateUse ? (
            <>
              <div className="flex items-center gap-3 rounded-sm bg-warning p-3 font-semibold text-warning-foreground">
                <TriangleAlert aria-hidden className="size-5 shrink-0" />
                <span className="text-foreground">
                  ระบุเวลาและเหตุผลลงในหมายเหตุ
                </span>
              </div>
              <Textarea
                label="หมายเหตุ"
                required
                value={value.lateRemark}
                onChange={(event) => set({ lateRemark: event.target.value })}
              />
            </>
          ) : null}
        </Panel>
      ) : null}

      <Panel title="ขออนุญาตใช้อุปกรณ์ภายในห้อง">
        <CheckboxList
          options={ROOM_EQUIPMENT.map((item) => ({ value: item, label: item }))}
          value={value.equipment}
          onChange={(equipment) => set({ equipment })}
          showClear={false}
          className="[&_[data-state=checked]]:border-primary [&_[data-state=checked]]:bg-primary"
        />
        <Textarea
          label="หมายเหตุ"
          placeholder="ระบุรายละเอียดการใช้งานอุปกรณ์เพิ่มเติม"
          value={value.equipmentRemark}
          onChange={(event) => set({ equipmentRemark: event.target.value })}
        />
      </Panel>

      <Panel title="รายละเอียดเพิ่มเติม">
        <Textarea
          label="หมายเหตุ (ถ้ามี)"
          value={value.remark}
          onChange={(event) => set({ remark: event.target.value })}
        />
      </Panel>
    </>
  );
}
