import { attendedDays } from './days';
import { monthName, monthShortName } from './format';
import type { WrappedConfig, WrappedEvent } from '../types';

/** อันดับหนึ่ง ถ้าคะแนนเท่ากันจะรวมชื่อไว้ใน label เดียว */
export interface Top { label: string; count: number }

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
  /** null = ยังไม่ได้ไปงานไหนเลย */
  topType: Top | null;
  topMonth: Top | null;
}

function joinTies(names: string[], unit: string) {
  return names.length > 3 ? `เท่ากัน ${names.length} ${unit}` : names.join(', ');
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

  const byType = [...types].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  const topTypes = byType.filter((t) => t.count === byType[0].count);
  const peak = Math.max(...byMonth);
  const topMonths = byMonth.flatMap((n, i) => (n === peak ? [i] : []));

  return {
    attended,
    total,
    dayCount: new Set(attended.flatMap(attendedDays)).size,
    percent,
    title: config.titles.filter((t) => percent >= t.minPercent).at(-1)?.title ?? '',
    byType,
    byMonth,
    topType: attended.length ? { label: joinTies(topTypes.map((t) => t.label), 'ประเภท'), count: byType[0].count } : null,
    topMonth: attended.length
      ? { label: topMonths.length === 1 ? monthName(topMonths[0]) : joinTies(topMonths.map(monthShortName), 'เดือน'), count: peak }
      : null,
  };
}
