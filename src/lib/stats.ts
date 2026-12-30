import { attendedDays } from './days';
import { monthName, monthShortName } from './format';
import type { WrappedConfig, WrappedEvent } from '../types';

/** อันดับหนึ่ง ถ้าคะแนนเท่ากันจะรวมชื่อไว้ใน label เดียว */
export interface Top { label: string; count: number }

/** month 0 = มกราคม */
export interface MonthEvents { month: number; events: WrappedEvent[] }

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
  /** งานที่ไปแยกตามเดือน เฉพาะเดือนที่ได้ไป (งานคร่อมเดือนอยู่ในเดือนของวันแรกที่ไป) */
  months: MonthEvents[];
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
  const months: MonthEvents[] = Array.from({ length: 12 }, (_, month) => ({ month, events: [] }));
  for (const e of attended) {
    const label = config.eventTypes[e.type] ?? e.type;
    types.set(label, (types.get(label) ?? 0) + 1);
    months[Number(attendedDays(e)[0].slice(5, 7)) - 1].events.push(e);
  }

  for (const { events } of months) events.sort((a, b) => attendedDays(a)[0].localeCompare(attendedDays(b)[0]));
  const byMonth = months.map((m) => m.events.length);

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
    months: months.filter((m) => m.events.length > 0),
    topType: attended.length ? { label: joinTies(topTypes.map((t) => t.label), 'ประเภท'), count: byType[0].count } : null,
    topMonth: attended.length
      ? { label: topMonths.length === 1 ? monthName(topMonths[0]) : joinTies(topMonths.map(monthShortName), 'เดือน'), count: peak }
      : null,
  };
}
