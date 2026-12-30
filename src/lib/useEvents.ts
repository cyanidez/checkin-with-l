import { useEffect, useMemo, useState } from 'react';
import { config } from '../config/wrapped.config';
import type { Attendance } from '../types';
import type { CardType } from './cards';
import type { CardOptions } from './formats';
import { normalizeAttendance } from './days';
import { initial, save } from './storage';

/**
 * รายการงานมาจากไฟล์ config เท่านั้น localStorage เก็บแค่งานที่ติ๊กและตัวเลือกการ์ด
 * แก้ไฟล์ config ทีหลังจึงเห็นผลทันที โดยงานที่ติ๊กไว้ไม่หาย
 */
export function useEvents() {
  const [saved, setSaved] = useState(initial.saved);

  useEffect(() => save(saved), [saved]);

  const events = useMemo(
    () =>
      config.events
        .map((e) => ({ ...e, attended: saved.attended[e.id] ?? e.attended }))
        .map((e) => ({ ...e, attended: normalizeAttendance(e) }))
        .sort((a, b) => a.date.localeCompare(b.date)),
    [saved],
  );

  const { fanName = config.fanName, format = 'ig', calendar = true, photo = config.member.photo } = saved;
  const options = useMemo<CardOptions>(() => ({ fanName, format, calendar, photo }), [fanName, format, calendar, photo]);

  return {
    saved,
    events,
    options,
    isModified: Object.keys(saved.attended).length > 0,
    setOptions: (change: Partial<CardOptions>) => setSaved((s) => ({ ...s, ...change })),
    setAttended: (id: string, value: Attendance) =>
      setSaved((s) => ({ ...s, attended: { ...s.attended, [id]: value } })),
    setCardCount: (photo: string, type: CardType, count: number) =>
      setSaved((s) => ({ ...s, cards: { ...s.cards, [photo]: { ...s.cards?.[photo], [type]: count } } })),
    reset: () => setSaved((s) => ({ ...s, attended: {} })),
  };
}
