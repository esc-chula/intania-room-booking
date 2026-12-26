import {
  DEPARTMENTS,
  emailError,
  englishNameError,
  GROUPS,
  phoneError,
  studentIdError,
  TITLES,
  YEARS,
  type Details,
} from "../../../lib/details";
import { SelectField, TextField } from "../fields";
import { Panel } from "../panel";

const options = (items: string[]) =>
  items.map((item) => ({ value: item, label: item }));

export function BookerPanel({
  value,
  onChange,
}: {
  value: Details;
  onChange: (changes: Partial<Details>) => void;
}) {
  // Complain about a field only once something is typed in it.
  const check = (text: string, rule: (text: string) => string | null) =>
    text ? rule(text) : null;

  return (
    <Panel title="ข้อมูลผู้จอง" description="ช่องที่มี * เป็นข้อมูลที่จำเป็น">
      <div className="grid gap-4 md:grid-cols-3">
        <SelectField
          label="คำนำหน้า"
          required
          hint={TITLES.join(" / ")}
          value={value.title}
          onValueChange={(title) => onChange({ title })}
          options={options(TITLES)}
        />
        <TextField
          label="ชื่อ"
          required
          autoComplete="given-name"
          value={value.firstName}
          onChange={(firstName) => onChange({ firstName })}
        />
        <TextField
          label="นามสกุล"
          required
          autoComplete="family-name"
          value={value.lastName}
          onChange={(lastName) => onChange({ lastName })}
        />
        <TextField
          label="รหัสนิสิต"
          required
          inputMode="numeric"
          maxLength={10}
          value={value.studentId}
          error={check(value.studentId, studentIdError)}
          onChange={(studentId) => onChange({ studentId })}
        />
        <SelectField
          label="ชั้นปี"
          required
          value={value.year}
          onValueChange={(year) => onChange({ year })}
          options={options(YEARS)}
        />
        <SelectField
          label="ภาค (Department)"
          required
          value={value.department}
          onValueChange={(department) => onChange({ department })}
          options={options(DEPARTMENTS)}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <SelectField
          label="กรูป (Group)"
          required
          value={value.group}
          onValueChange={(group) => onChange({ group })}
          options={options(GROUPS)}
        />
        <TextField
          label="เบอร์โทรศัพท์"
          required
          type="tel"
          autoComplete="tel"
          value={value.phone}
          error={check(value.phone, phoneError)}
          onChange={(phone) => onChange({ phone })}
        />
        <TextField
          label="อีเมลสำหรับการแจ้งเตือน"
          required
          type="email"
          autoComplete="email"
          value={value.email}
          error={check(value.email, emailError)}
          onChange={(email) => onChange({ email })}
        />
        <TextField
          label="ID Line (ถ้ามี)"
          value={value.lineId}
          onChange={(lineId) => onChange({ lineId })}
        />
        <TextField
          label="ชื่อ - นามสกุล (ภาษาอังกฤษ)"
          required
          className="md:col-span-2"
          hint="จำเป็นสำหรับสแกนเข้า ENG 100 ชั้น 3 • เช่น Somchai Jaidee"
          value={value.englishName}
          error={check(value.englishName, englishNameError)}
          onChange={(englishName) => onChange({ englishName })}
        />
      </div>
    </Panel>
  );
}
