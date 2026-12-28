import type { LocationStatus } from "@/domain/booking";

// Sample data (open question 1). The status is fixed here; a real one depends on
// the chosen date and time.
export type Room = {
  id: string;
  name: string;
  building: string;
  floor: number;
  capacity: number;
  airConditioned: boolean;
  equipment: string[];
  status: LocationStatus;
  /** Condition for entering the room, shown in its details. */
  notice?: string;
  /** Rules of this room, agreed to before sending. */
  terms?: string;
};

export const BUILDINGS = ["อาคารวิศวกรรม 100 ปี", "อาคารวิศวกรรม 3"];
export const EQUIPMENT = ["โปรเจกเตอร์", "ไมโครโฟน", "Wi-Fi"];

const eng100 = (number: string): Room => ({
  id: `eng100-${number}`,
  name: `ENG 100 / ${number}`,
  building: BUILDINGS[0]!,
  floor: 3,
  capacity: 40,
  airConditioned: true,
  equipment: EQUIPMENT,
  status: "vacant",
  notice: "กรอกชื่อ–นามสกุลภาษาอังกฤษเพื่อสแกนเข้า ENG 100 ชั้น 3",
  terms:
    "ต้องใช้ชื่อภาษาอังกฤษตรงกับบัญชีสำหรับสแกนเข้าอาคาร ห้ามนำอาหารเข้าห้อง และจัดโต๊ะเก้าอี้คืนตามเดิมก่อนออก",
});

const eng3 = (
  number: string,
  floor: number,
  capacity: number,
  status: LocationStatus,
): Room => ({
  id: `eng3-${number}`,
  name: `ENG 3 / ${number}`,
  building: BUILDINGS[1]!,
  floor,
  capacity,
  airConditioned: true,
  equipment: ["โปรเจกเตอร์", "Wi-Fi"],
  status,
});

export const SAMPLE_ROOMS: Room[] = [
  eng100("301"),
  eng100("302"),
  eng100("303"),
  eng3("409", 4, 60, "booked"),
  eng3("402", 4, 35, "restricted"),
  eng3("302", 3, 20, "unavailable"),
];
