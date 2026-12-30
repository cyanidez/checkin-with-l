import { attendedDays } from './days';
import type { WrappedConfig, WrappedEvent } from '../types';

export interface Stats {
  attended: WrappedEvent[];
  total: number;
  /** จำนวนวันที่ไป วันเดียวกันไปหลายงานนับเป็น 1 วัน */
  dayCount: number;
  percent: number;
  title: string;
  /** ชนิดงานที่ไป เรียงจากมากไปน้อย */
  byType: { label: string; count: number }[];
  /** จำนวนงานที่ไปในแต่ละเดือน index 0 = มกราคม */
  byMonth: number[];
}

export function getStats(events: WrappedEvent[], config: WrappedConfig): Stats {
  const attended = events.filter((e) => attendedDays(e).length > 0);
  const total = events.length;
  const percent = total ? Math.round((attended.length / total) * 100) : 0;

  const types = new Map<string, number>();
  const byMonth = Array<number>(12).fill(0);
  for (const e of attended) {
    const label = config.eventTypes[e.type] ?? e.type;
    types.set(label, (types.get(label) ?? 0) + 1);
    byMonth[Number(attendedDays(e)[0].slice(5, 7)) - 1]++;
  }

  return {
    attended,
    total,
    dayCount: new Set(attended.flatMap(attendedDays)).size,
    percent,
    title: config.titles.filter((t) => percent >= t.minPercent).at(-1)?.title ?? '',
    byType: [...types].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count),
    byMonth,
  };
}
