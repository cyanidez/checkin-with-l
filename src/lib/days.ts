import type { Attendance, WrappedEvent } from '../types';

const DAY_MS = 86_400_000;

/** ทุกวันของงาน เป็น YYYY-MM-DD เรียงจากวันแรก */
export function eventDays({ date, endDate }: Pick<WrappedEvent, 'date' | 'endDate'>): string[] {
  if (!endDate || endDate <= date) return [date];
  const start = Date.parse(date);
  const count = Math.round((Date.parse(endDate) - start) / DAY_MS) + 1;
  return Array.from({ length: count }, (_, i) => new Date(start + i * DAY_MS).toISOString().slice(0, 10));
}

export function attendedDays(event: WrappedEvent): string[] {
  const { attended } = event;
  const days = eventDays(event);
  if (Array.isArray(attended)) return days.filter((d) => attended.includes(d));
  return attended ? days : [];
}

/** ไปครบทุกวัน = true, ไม่ได้ไปเลย = false, ไปบางวัน = รายการวัน */
export function normalizeAttendance(event: WrappedEvent): Attendance {
  const picked = attendedDays(event);
  if (!picked.length) return false;
  return picked.length === eventDays(event).length ? true : picked;
}

export function toggleDay(event: WrappedEvent, day: string): Attendance {
  const picked = attendedDays(event);
  return picked.includes(day) ? picked.filter((d) => d !== day) : [...picked, day];
}
