import { describe, expect, it } from "bun:test";
import { detailsError, emptyDetails, type Details } from "./details";

const complete: Details = {
  ...emptyDetails(),
  organisation: "กรุ๊ป",
  activity: "วิศวฯ อาสา",
  purpose: "ประชุม",
  attendees: "30",
  title: "นาย (Mr.)",
  firstName: "สมชาย",
  lastName: "ใจดี",
  studentId: "6730123421",
  year: "3",
  department: "วิศวกรรมคอมพิวเตอร์",
  group: "A",
  phone: "081-234-5678",
  email: "somchai.j@student.chula.ac.th",
  englishName: "Somchai Jaidee",
};
const full = { ...complete, organisation: "โครงการ", projectCode: "6921" };

describe("detailsError", () => {
  it("accepts a complete form of either kind", () => {
    expect(detailsError(complete, false)).toBeNull();
    expect(detailsError(full, true)).toBeNull();
  });

  it("refuses an empty form and badly written fields", () => {
    expect(detailsError(emptyDetails(), false)).not.toBeNull();
    for (const changes of [
      { attendees: "0" },
      { studentId: "673012342" },
      { phone: "12345" },
      { email: "somchai" },
      { englishName: "สมชาย" },
    ]) {
      expect(detailsError({ ...complete, ...changes }, false)).not.toBeNull();
    }
  });

  it("needs a project code ending in 21 from the full form only", () => {
    expect(detailsError({ ...full, projectCode: "6912" }, true)).not.toBeNull();
  });

  it("needs a remark for late use", () => {
    expect(detailsError({ ...full, lateUse: true }, true)).not.toBeNull();
    const remarked = { ...full, lateUse: true, lateRemark: "ถึง 20:30" };
    expect(detailsError(remarked, true)).toBeNull();
  });

  it("refuses an organisation of the other form", () => {
    expect(detailsError(complete, true)).not.toBeNull();
  });
});
