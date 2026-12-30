import { config } from '../config/wrapped.config';
import type { Attendance } from '../types';
import { parseCards, type CardCounts } from './cards';
import { isFormat, type FormatName } from './formats';

export interface Saved {
  fanName?: string;
  format?: FormatName;
  calendar?: boolean;
  photo?: string;
  cards?: CardCounts;
  attended: Record<string, Attendance>;
}

const KEY = `l-wrapped-${config.year}`;
const PARAM = 's';

/** ข้อมูลมาจาก localStorage หรือ URL จึงต้องกรองให้เหลือเฉพาะรูปแบบที่ถูกต้อง */
function parse(json: string): Saved {
  const data = JSON.parse(json);
  const isAttendance = (v: unknown): v is Attendance =>
    typeof v === 'boolean' || (Array.isArray(v) && v.every((d) => typeof d === 'string'));
  return {
    fanName: typeof data?.fanName === 'string' ? data.fanName.slice(0, 30) : undefined,
    format: isFormat(data?.format) ? data.format : undefined,
    calendar: typeof data?.calendar === 'boolean' ? data.calendar : undefined,
    photo: typeof data?.photo === 'string' ? data.photo : undefined,
    cards: parseCards(data?.cards),
    attended: Object.fromEntries(
      Object.entries(data?.attended ?? {}).filter((entry): entry is [string, Attendance] => isAttendance(entry[1])),
    ),
  };
}

function read(): Saved {
  try {
    return parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return { attended: {} };
  }
}

export function save(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // private mode / storage เต็ม: ใช้งานต่อได้ แค่ไม่ถูกจำไว้
  }
}

const encode = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');

const decode = (code: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0)));

/**
 * ลิงก์ที่ LINE จะเปิดใน Safari/Chrome ให้
 * localStorage ของ LINE กับเบราว์เซอร์นอกแยกกัน จึงต้องแนบงานที่ติ๊กไว้ไปกับลิงก์
 */
export function externalBrowserUrl(saved: Saved) {
  const url = new URL(location.pathname, location.origin);
  url.searchParams.set('openExternalBrowser', '1');
  url.searchParams.set(PARAM, encode(JSON.stringify(saved)));
  return url.href;
}

/** อ่านครั้งเดียวตอนเปิดเว็บ ถ้ามีข้อมูลแนบมากับลิงก์ให้ใช้ข้อมูลนั้น แล้วลบออกจาก URL */
function init(): { saved: Saved; fromLink: boolean } {
  const current = read();
  const code = new URLSearchParams(location.search).get(PARAM);
  if (!code) return { saved: current, fromLink: false };
  history.replaceState(null, '', location.pathname);
  try {
    const incoming = parse(decode(code));
    const wouldOverwrite =
      (Object.keys(current.attended).length > 0 || Object.keys(current.cards ?? {}).length > 0) && JSON.stringify(current) !== JSON.stringify(incoming);
    if (wouldOverwrite && !confirm('เบราว์เซอร์นี้มีงานหรือการ์ดที่บันทึกไว้อยู่แล้ว ใช้ข้อมูลที่ส่งมาแทนไหม?')) {
      return { saved: current, fromLink: false };
    }
    return { saved: incoming, fromLink: true };
  } catch {
    return { saved: current, fromLink: false };
  }
}

export const initial = init();
