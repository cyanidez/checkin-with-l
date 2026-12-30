import { cardTypes } from '../config/cards.config';
import { photos } from './photos';

export type CardType = (typeof cardTypes)[number]['id'];
/** จำนวนการ์ดที่มี: ชื่อไฟล์รูป > ประเภท > จำนวนใบ */
export type CardCounts = Record<string, Partial<Record<CardType, number>>>;

export const MAX_CARDS = 999;

/** กรองข้อมูลจาก localStorage/ลิงก์ ให้เหลือเฉพาะประเภทที่รู้จักและจำนวนเต็มบวก */
export function parseCards(data: unknown): CardCounts {
  if (typeof data !== 'object' || !data) return {};
  const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) <= MAX_CARDS;
  return Object.fromEntries(
    Object.entries(data)
      .map(([photo, counts]) => [
        photo,
        Object.fromEntries(cardTypes.map(({ id }) => [id, counts?.[id]]).filter(([, n]) => isCount(n))),
      ] as const)
      .filter(([, counts]) => Object.keys(counts).length > 0),
  );
}

export const photoTotal = (cards: CardCounts, photo: string) =>
  cardTypes.reduce((sum, { id }) => sum + (cards[photo]?.[id] ?? 0), 0);

/** นับเฉพาะรูปที่ยังแสดงอยู่ ยอดรวมจึงตรงกับที่เห็นบนหน้าเว็บ */
export const typeTotal = (cards: CardCounts, type: CardType) =>
  photos.reduce((sum, { id }) => sum + (cards[id]?.[type] ?? 0), 0);
