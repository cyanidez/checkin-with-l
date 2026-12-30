import { useEffect, useState } from 'react';
import { showCardsPage } from '../config/cards.config';

export type View = 'wrapped' | 'cards';
export const viewLinks: Record<View, string> = { wrapped: '#/', cards: '#/cards' };

const current = (): View => (showCardsPage && location.hash === viewLinks.cards ? 'cards' : 'wrapped');

/** หน้าที่เปิดอยู่เก็บใน URL ปุ่มย้อนกลับและการรีเฟรชจึงใช้ได้ปกติ */
export function useView() {
  const [view, setView] = useState(current);
  useEffect(() => {
    const update = () => setView(current());
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  useEffect(() => {
    if (location.hash.startsWith('#/')) scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);
  return view;
}
