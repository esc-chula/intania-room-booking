import type { BookingRequest } from "./requests";

// Made-up requests, used until the API has a request history endpoint. They
// cover every booking type and status, and fill more than one page.
export const SAMPLE_REQUESTS: BookingRequest[] = [
  {
    id: "0136",
    title: "ประชุมทีมงานค่ายวิศวกรรม",
    type: "single-day",
    status: "pending",
    submittedAt: "2026-12-21T10:15:00+07:00",
    slots: [
      {
        location: "ENG3 301",
        startDate: "2027-01-14",
        endDate: "2027-01-14",
        startTime: "14:00",
        endTime: "15:30",
      },
    ],
  },
  {
    id: "0135",
    title: "นิทรรศการผลงานนิสิต",
    type: "multi-day",
    status: "approved",
    submittedAt: "2026-12-18T09:40:00+07:00",
    slots: [
      {
        location: "ENG100 305",
        startDate: "2027-01-11",
        endDate: "2027-01-22",
        startTime: "10:30",
        endTime: "16:00",
      },
    ],
  },
  {
    id: "0134",
    title: "ติวก่อนสอบกลางภาค",
    type: "weekly",
    status: "cancelled",
    submittedAt: "2026-12-15T16:05:00+07:00",
    slots: [
      {
        location: "ENG3 301",
        startDate: "2027-01-18",
        endDate: "2027-02-23",
        startTime: "14:00",
        endTime: "15:30",
        weekdays: [0, 1],
      },
    ],
  },
  {
    id: "0133",
    title: "งานเปิดบ้านชมรม",
    type: "custom",
    status: "pending",
    submittedAt: "2026-12-14T13:20:00+07:00",
    slots: [
      {
        location: "ENG3 301",
        startDate: "2027-01-25",
        endDate: "2027-01-26",
        startTime: "14:00",
        endTime: "15:30",
      },
      {
        location: "ENG100 305",
        startDate: "2027-01-25",
        endDate: "2027-01-29",
        startTime: "09:00",
        endTime: "12:00",
      },
      {
        location: "ENG100 Large Meeting Room",
        startDate: "2027-02-01",
        endDate: "2027-02-01",
        startTime: "13:00",
        endTime: "17:00",
      },
    ],
  },
  {
    id: "0132",
    title: "ซ้อมนำเสนอโครงงาน",
    type: "single-day",
    status: "rejected",
    submittedAt: "2026-12-10T11:00:00+07:00",
    slots: [
      {
        location: "ENG4 201",
        startDate: "2026-12-28",
        endDate: "2026-12-28",
        startTime: "09:00",
        endTime: "12:00",
      },
    ],
  },
  {
    id: "0131",
    title: "อบรมการเขียนโปรแกรม",
    type: "multi-day",
    status: "approved",
    submittedAt: "2026-12-03T08:30:00+07:00",
    slots: [
      {
        location: "ENG3 218",
        startDate: "2026-12-19",
        endDate: "2026-12-20",
        startTime: "09:00",
        endTime: "16:00",
      },
    ],
  },
  {
    id: "0130",
    title: "ประชุมกรรมการชมรม",
    type: "weekly",
    status: "approved",
    submittedAt: "2026-11-24T15:45:00+07:00",
    slots: [
      {
        location: "ENG3 302",
        startDate: "2026-12-09",
        endDate: "2027-01-27",
        startTime: "17:00",
        endTime: "19:00",
        weekdays: [2],
      },
    ],
  },
  {
    id: "0129",
    title: "กิจกรรมต้อนรับศิษย์เก่า",
    type: "custom",
    status: "approved",
    submittedAt: "2026-11-16T10:00:00+07:00",
    slots: [
      {
        location: "ลานเกียร์",
        startDate: "2026-12-05",
        endDate: "2026-12-05",
        startTime: "16:00",
        endTime: "20:00",
      },
      {
        location: "ENG100 305",
        startDate: "2026-12-04",
        endDate: "2026-12-05",
        startTime: "08:00",
        endTime: "20:00",
      },
    ],
  },
  {
    id: "0128",
    title: "สัมภาษณ์ทีมงาน",
    type: "single-day",
    status: "cancelled",
    submittedAt: "2026-11-09T14:10:00+07:00",
    slots: [
      {
        location: "ENG3 303",
        startDate: "2026-11-25",
        endDate: "2026-11-25",
        startTime: "13:00",
        endTime: "16:00",
      },
    ],
  },
  {
    id: "0127",
    title: "เวิร์กช็อปออกแบบ",
    type: "single-day",
    status: "approved",
    submittedAt: "2026-10-28T09:25:00+07:00",
    slots: [
      {
        location: "ENG4 202",
        startDate: "2026-11-13",
        endDate: "2026-11-13",
        startTime: "09:00",
        endTime: "15:00",
      },
    ],
  },
  {
    id: "0126",
    title: "ซ้อมดนตรี",
    type: "weekly",
    status: "rejected",
    submittedAt: "2026-10-12T18:30:00+07:00",
    slots: [
      {
        location: "ENG3 218",
        startDate: "2026-11-03",
        endDate: "2026-11-26",
        startTime: "17:00",
        endTime: "20:00",
        weekdays: [1, 3],
      },
    ],
  },
  {
    id: "0125",
    title: "ประชุมวางแผนกิจกรรม",
    type: "single-day",
    status: "approved",
    submittedAt: "2026-10-05T12:00:00+07:00",
    slots: [
      {
        location: "ENG3 301",
        startDate: "2026-10-21",
        endDate: "2026-10-21",
        startTime: "12:00",
        endTime: "13:00",
      },
    ],
  },
];
