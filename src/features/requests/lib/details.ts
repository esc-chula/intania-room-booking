import { z } from "zod";
import type { SessionUser } from "@/domain/auth";
import { projectCodeError } from "@/domain/booking-rules";

// The choices of step 2. The lists of departments and groups are samples until
// OS gives the real ones (open question 37).
export const SHORT_ORGANISATIONS = [
  "นิสิตทั่วไป",
  "กรุ๊ป",
  "กิจกรรมของภาควิชา",
];
export const FULL_ORGANISATIONS = ["โครงการ", "ESC69", "ชมรม"];
export const TITLES = ["นาย (Mr.)", "นางสาว (Ms.)", "อื่น ๆ"];
export const YEARS = ["1", "2", "3", "4", "5 ขึ้นไป"];
export const DEPARTMENTS = [
  "ยังไม่เลือกภาควิชา",
  "วิศวกรรมคอมพิวเตอร์",
  "วิศวกรรมเคมี",
  "วิศวกรรมเครื่องกล",
  "วิศวกรรมไฟฟ้า",
  "วิศวกรรมโยธา",
  "วิศวกรรมสำรวจ",
  "วิศวกรรมสิ่งแวดล้อม",
  "วิศวกรรมอุตสาหการ",
  "วิศวกรรมแหล่งน้ำ",
  "วิศวกรรมโลหการ",
  "วิศวกรรมเหมืองแร่และปิโตรเลียม",
  "วิศวกรรมนิวเคลียร์",
];
export const GROUPS = [..."ABCDEFGHJKLMNPQRST"];
export const ROOM_EQUIPMENT = ["โพรเจกเตอร์", "ไมโครโฟน", "เครื่องปรับอากาศ"];

export const detailsSchema = z.object({
  organisation: z.string(),
  /** Activity name, or project name in the full form. */
  activity: z.string(),
  projectCode: z.string(),
  purpose: z.string(),
  attendees: z.string(),
  title: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  studentId: z.string(),
  year: z.string(),
  department: z.string(),
  group: z.string(),
  phone: z.string(),
  email: z.string(),
  lineId: z.string(),
  englishName: z.string(),
  lateUse: z.boolean(),
  lateRemark: z.string(),
  equipment: z.array(z.string()),
  equipmentRemark: z.string(),
  remark: z.string(),
});

export type Details = z.infer<typeof detailsSchema>;

export const emptyDetails = (user?: SessionUser): Details => ({
  organisation: "",
  activity: "",
  projectCode: "",
  purpose: "",
  attendees: "",
  title: "",
  firstName: user?.firstName ?? "",
  lastName: user?.lastName ?? "",
  studentId: "",
  year: "",
  department: "",
  group: "",
  phone: "",
  email: user?.email ?? "",
  lineId: "",
  englishName: "",
  lateUse: false,
  lateRemark: "",
  equipment: [],
  equipmentRemark: "",
  remark: "",
});

export const attendeesError = (value: string) =>
  /^[1-9]\d*$/.test(value) ? null : "กรุณากรอกจำนวนผู้เข้าร่วมเป็นตัวเลข";

export const studentIdError = (value: string) =>
  /^\d{10}$/.test(value) ? null : "รหัสนิสิตต้องเป็นตัวเลข 10 หลัก";

export const phoneError = (value: string) =>
  /^0\d{8,9}$/.test(value.replace(/[-\s]/g, ""))
    ? null
    : "กรุณากรอกเบอร์โทรศัพท์ให้ถูกต้อง";

export const emailError = (value: string) =>
  z.string().email().safeParse(value.trim()).success
    ? null
    : "กรุณากรอกอีเมลให้ถูกต้อง";

export const englishNameError = (value: string) =>
  /^[A-Za-z][A-Za-z .'-]*$/.test(value.trim())
    ? null
    : "กรุณากรอกชื่อ–นามสกุลเป็นภาษาอังกฤษ";

/** Why step 2 is not complete, or null when it is. In the order of the page. */
export function detailsError(details: Details, fullForm: boolean) {
  const required = (value: string, message: string) =>
    value.trim() ? null : message;
  // A draft can outlive a change of role, so the choice must be one on show.
  const organisations = fullForm ? FULL_ORGANISATIONS : SHORT_ORGANISATIONS;

  const checks = [
    organisations.includes(details.organisation) ? null : "กรุณาเลือกหน่วยงาน",
    required(
      details.activity,
      fullForm ? "กรุณากรอกชื่อโครงการ" : "กรุณากรอกชื่อกิจกรรม",
    ),
    fullForm ? projectCodeError(details.projectCode) : null,
    required(details.purpose, "กรุณากรอกวัตถุประสงค์ในการใช้"),
    attendeesError(details.attendees),
    required(details.title, "กรุณาเลือกคำนำหน้า"),
    required(details.firstName, "กรุณากรอกชื่อ"),
    required(details.lastName, "กรุณากรอกนามสกุล"),
    studentIdError(details.studentId),
    required(details.year, "กรุณาเลือกชั้นปี"),
    required(details.department, "กรุณาเลือกภาควิชา"),
    required(details.group, "กรุณาเลือกกรุ๊ป"),
    phoneError(details.phone),
    emailError(details.email),
    englishNameError(details.englishName),
    fullForm && details.lateUse
      ? required(details.lateRemark, "กรุณาระบุเวลาและเหตุผลในหมายเหตุ")
      : null,
  ];
  return checks.find((error) => error !== null) ?? null;
}
