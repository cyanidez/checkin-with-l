/** true = ไปครบทุกวัน, false = ไม่ได้ไป, รายการ YYYY-MM-DD = ไปเฉพาะบางวัน */
export type Attendance = boolean | string[];

export interface WrappedEvent {
  id: string;
  name: string;
  /** ชื่อสั้นสำหรับรูป PNG */
  shortName?: string;
  /** YYYY-MM-DD */
  date: string;
  /** YYYY-MM-DD เฉพาะงานหลายวัน */
  endDate?: string;
  venue?: string;
  type: string;
  attended: Attendance;
}

export interface WrappedConfig {
  year: number;
  fanName: string;
  member: { nickname: string; stageName: string; fullName: string; team: string; generation: string; photo: string; photoCredit: string };
  eventTypes: Record<string, string>;
  titles: { minPercent: number; title: string }[];
  events: WrappedEvent[];
}
