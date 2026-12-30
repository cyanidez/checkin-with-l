import { useEffect, useMemo, useState } from 'react';
import { config } from '../config/wrapped.config';
import type { Attendance } from '../types';
import { normalizeAttendance } from './days';

/**
 * รายการงานมาจากไฟล์ config เท่านั้น localStorage เก็บแค่ชื่อและงานที่ติ๊ก
 * แก้ไฟล์ config ทีหลังจึงเห็นผลทันที โดยงานที่ติ๊กไว้ไม่หาย
 */
interface Saved {
  fanName?: string;
  attended: Record<string, Attendance>;
}

const KEY = `l-wrapped-${config.year}`;
const empty: Saved = { attended: {} };

function load(): Saved {
  try {
    const { fanName, attended = {} } = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return { fanName, attended };
  } catch {
    return empty;
  }
}

export function useEvents() {
  const [saved, setSaved] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      // private mode / storage เต็ม: ใช้งานต่อได้ แค่ไม่ถูกจำไว้
    }
  }, [saved]);

  const events = useMemo(
    () =>
      config.events
        .map((e) => ({ ...e, attended: saved.attended[e.id] ?? e.attended }))
        .map((e) => ({ ...e, attended: normalizeAttendance(e) }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [saved],
  );

  return {
    events,
    fanName: saved.fanName ?? config.fanName,
    isModified: Object.keys(saved.attended).length > 0,
    setFanName: (fanName: string) => setSaved((s) => ({ ...s, fanName })),
    setAttended: (id: string, value: Attendance) =>
      setSaved((s) => ({ ...s, attended: { ...s.attended, [id]: value } })),
    reset: () => setSaved((s) => ({ ...empty, fanName: s.fanName })),
  };
}
