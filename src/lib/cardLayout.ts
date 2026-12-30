import type { WrappedEvent } from '../types';
import { formats, type Box, type CardOptions } from './formats';
import type { MonthEvents, Stats } from './stats';

/** จัดวางการ์ด PNG: คำนวณล้วน ๆ ไม่แตะ canvas หน้าเว็บจึงใช้ถามได้ว่าปฏิทินมีที่พอไหม */

export interface ListEvent { event: WrappedEvent; y: number }
/** กล่องของหนึ่งเดือน เดือนที่ยาวเกินคอลัมน์จะแบ่งเป็นหลายกล่อง กล่องถัดไปเป็น continued */
export interface MonthBlock extends Box { month: number; count: number; continued: boolean; events: ListEvent[] }
export interface MonthList { size: number; row: number; blocks: MonthBlock[] }

const COLUMN_GAP = 28;
const MAX_SIZE = 34;
const MIN_SIZE = 12;
const LINE_HEIGHTS = [1.8, 1.7, 1.6, 1.5, 1.42];

/** ใส่ทุกเดือนลงคอลัมน์ตามขนาดตัวอักษรที่ให้ คืน null ถ้าไม่พอ */
function place(months: MonthEvents[], box: Box, columns: number, size: number, lineHeight: number): MonthList | null {
  const w = (box.w - COLUMN_GAP * (columns - 1)) / columns;
  const row = size * lineHeight;
  const padding = size * 0.3; // ใต้หัวเดือน และใต้งานสุดท้ายในกล่อง
  const gap = size * 0.5;
  const bottom = box.y + box.h + 0.5;
  const height = (rows: number) => row * (rows + 1) + padding * 2;
  const blocks: MonthBlock[] = [];
  let column = 0;
  let y = box.y;

  for (const { month, events } of months) {
    let rest = events;
    while (rest.length) {
      const room = Math.floor((bottom - y - padding * 2) / row) - 1;
      // เหลือที่น้อย หรือเดือนสั้นที่ไม่ควรถูกแบ่ง: ขึ้นคอลัมน์ใหม่ทั้งกล่อง
      if (room < rest.length && y > box.y && (room < 2 || rest.length < 3)) {
        column++;
        y = box.y;
        continue;
      }
      if (room < 1 || column >= columns) return null;
      const shown = rest.slice(0, room);
      const top = y;
      blocks.push({
        month, count: events.length, continued: rest !== events,
        x: box.x + column * (w + COLUMN_GAP), y, w, h: height(shown.length),
        events: shown.map((event, i) => ({ event, y: top + padding + row * (i + 1) })),
      });
      y += height(shown.length) + gap;
      rest = rest.slice(room);
      if (rest.length) {
        column++;
        y = box.y;
      }
    }
  }
  return { size, row, blocks };
}

const graphemes = new Intl.Segmenter('th', { granularity: 'grapheme' });
const nameLength = (event: WrappedEvent) => [...graphemes.segment(event.shortName ?? event.name)].length;

/** ตัวใหญ่ที่สุดที่ใส่ได้ครบทุกงานโดยชื่อไม่ถูกตัด แล้วค่อยขยายระยะบรรทัดถ้ายังมีที่เหลือ */
function fitList(months: MonthEvents[], box: Box): MonthList | null {
  const longest = Math.max(...months.flatMap((m) => m.events.map(nameLength)));
  let best: { size: number; columns: number } | null = null;
  for (let columns = 1; columns <= 3; columns++) {
    const columnWidth = (box.w - COLUMN_GAP * (columns - 1)) / columns;
    // ประมาณความกว้าง: ช่องวันที่รวมขอบกล่องราว 4.6 เท่าของขนาดตัวอักษร ชื่อเฉลี่ยราว 0.47 เท่าต่อตัว
    const widest = Math.min(MAX_SIZE, Math.floor(columnWidth / (4.6 + longest * 0.47)));
    for (let size = widest; size >= MIN_SIZE && size > (best?.size ?? 0); size--) {
      if (place(months, box, columns, size, LINE_HEIGHTS.at(-1)!)) best = { size, columns };
      if (best?.columns === columns) break;
    }
  }
  if (!best) return null;
  for (const lineHeight of LINE_HEIGHTS) {
    const list = place(months, box, best.columns, best.size, lineHeight);
    if (list) return list;
  }
  return null;
}

export const calendarHeight = (w: number) => {
  const cell = (w - 24 * 2 - 18 * 5) / 6 / 7;
  return 24 * 2 + (36 + cell * 6) * 2 + 12;
};

export interface CardPlan {
  /** big = รูปใหญ่ (งานน้อย), compact = ย่อรูปให้รายการงานมีที่ */
  hero: 'big' | 'compact';
  /** null = ไม่แสดงปฏิทิน */
  calendar: Box | null;
  list: MonthList | null;
}

export const COMPACT_LETTER = { portrait: 400, wide: 300 };
export const COMPACT_SIDE = 440;
export const FOOTER = 42;

/** พื้นที่ใต้/ข้างส่วนหัวของการ์ด ที่เหลือให้ปฏิทินกับรายการงาน */
function bodyBox(format: CardOptions['format'], hero: CardPlan['hero']): Box {
  const { width, height, letter, safe } = formats[format];
  const bottom = safe.y + safe.h - FOOTER;
  let { x, y, w } = safe;
  if (width > height) {
    const side = hero === 'big' ? letter : COMPACT_SIDE;
    x += side + 50;
    w -= side + 50;
    y += hero === 'big' ? 480 : 70;
  } else {
    y += hero === 'big' ? 76 + letter + 300 : 76 + COMPACT_LETTER.portrait + 26;
  }
  return { x, y, w, h: bottom - y };
}

export function planCard({ months }: Stats, { format, calendar: wantsCalendar }: CardOptions): CardPlan {
  const attempt = (hero: CardPlan['hero'], withCalendar: boolean, minSize: number): CardPlan | null => {
    const body = bodyBox(format, hero);
    let calendar: Box | null = null;
    if (withCalendar) {
      calendar = { ...body, h: calendarHeight(body.w) };
      if (calendar.h > body.h) return null;
      const used = calendar.h + 22;
      body.y += used;
      body.h -= used;
    }
    if (!months.length) return { hero, calendar, list: null };
    const list = fitList(months, body);
    return list && list.size >= minSize ? { hero, calendar, list } : null;
  };
  // งานเยอะจนตัวหนังสือเล็กเกินอ่าน: ตัดปฏิทินออกก่อน รายการงานต้องอยู่ครบ
  return (
    attempt('big', wantsCalendar, 28) ??
    attempt('compact', wantsCalendar, 20) ??
    attempt('compact', false, 0) ??
    { hero: 'compact', calendar: null, list: null }
  );
}
