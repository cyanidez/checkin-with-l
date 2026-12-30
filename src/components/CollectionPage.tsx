import { useEffect, useRef, useState } from 'react';
import { cardTypes } from '../config/cards.config';
import { config } from '../config/wrapped.config';
import { MAX_CARDS, photoTotal, typeTotal, type CardCounts, type CardType } from '../lib/cards';
import { findPhoto, photos } from '../lib/photos';
import { TradeCard } from './TradeCard';

const stepButton =
  'size-10 flex-none sm:size-11 rounded-full bg-ink text-2xl leading-none font-semibold text-white disabled:cursor-default disabled:opacity-25';

interface Props {
  cards: CardCounts;
  /** รูปที่เปิดไว้ตอนเข้าหน้า */
  initialPhoto: string;
  onChange: (photo: string, type: CardType, count: number) => void;
}

export function CollectionPage({ cards, initialPhoto, onChange }: Props) {
  const [photoId, setPhotoId] = useState(initialPhoto);
  const photo = findPhoto(photoId);
  const strip = useRef<HTMLDivElement>(null);

  // แถวรูปบนมือถือยาวเกินจอ เลื่อนให้เห็นรูปที่เลือกอยู่ โดยไม่ขยับทั้งหน้า
  useEffect(() => {
    const row = strip.current!;
    const item = row.querySelector('input:checked')!.closest('label')!;
    row.scrollLeft += item.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - item.clientWidth) / 2;
  }, [photoId]);

  const totals = cardTypes.map((type) => ({ ...type, count: typeTotal(cards, type.id) }));
  const total = totals.reduce((sum, t) => sum + t.count, 0);

  return (
    <main className="mx-auto grid max-w-[1080px] gap-6 px-4 pt-6 pb-16 sm:px-6">
      <header>
        <h1 className="font-display text-[2rem] leading-[1.3] font-semibold lg:text-[2.5rem]">การ์ดของ{config.member.nickname}</h1>
        <p className="text-lg">เลือกรูป แล้วใส่จำนวนการ์ดที่มี</p>
      </header>

      <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        <div className="col-span-2 rounded-2xl bg-ink px-4 py-3 text-white sm:col-span-1">
          <dt className="text-sm">ทั้งหมด</dt>
          <dd className="font-display text-2xl font-semibold text-pink">{total} ใบ</dd>
        </div>
        {totals.map((t) => (
          <div key={t.id} className={`card-${t.id} rounded-2xl px-4 py-3`}>
            <dt className="text-sm font-semibold">{t.name}</dt>
            <dd className="font-display text-2xl font-semibold">{t.count} ใบ</dd>
          </div>
        ))}
      </dl>

      <fieldset className="min-w-0">
        <legend className="mb-1 font-semibold">เลือกรูป</legend>
        {/* มือถือเลื่อนแนวนอน การ์ดด้านล่างจึงอยู่ใกล้มือ จอใหญ่เห็นครบทุกรูป */}
        <div ref={strip} className="-mx-4 flex gap-3 overflow-x-auto px-4 py-2 sm:mx-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:px-0">
          {photos.map((p) => {
            const count = photoTotal(cards, p.id);
            return (
              <label key={p.id} className="group relative grid w-20 flex-none cursor-pointer content-start gap-2 text-center text-xs leading-snug font-semibold sm:w-auto">
                <input
                  type="radio" name="card-photo" className="peer sr-only" checked={p.id === photo.id}
                  onChange={() => setPhotoId(p.id)}
                />
                <span className="photo-thumb rounded-lg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-hot">
                  <img src={p.thumb} alt="" width={240} height={240} draggable={false} />
                </span>
                <span className="rounded-md px-1 py-0.5 wrap-anywhere peer-checked:bg-ink peer-checked:text-[#ffe9a3]">{p.name}</span>
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 z-1 min-w-6 rounded-full bg-hot px-1.5 py-1 leading-none text-white">
                    {count}<span className="sr-only"> ใบ</span>
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      <section aria-labelledby="set-title" className="grid gap-4">
        <h2 id="set-title" className="font-display text-2xl leading-[1.3] font-semibold wrap-anywhere">{photo.name}</h2>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 lg:grid-cols-4">
          {cardTypes.map((type) => {
            const count = cards[photo.id]?.[type.id] ?? 0;
            const set = (n: number) => onChange(photo.id, type.id, n);
            return (
              <li key={type.id} className="grid content-between gap-3">
                <TradeCard type={type} photo={photo} />
                <div role="group" aria-label={`จำนวน${type.name}`} className="flex items-center justify-between gap-1">
                  <button type="button" className={stepButton} aria-label={`ลด${type.name}`} disabled={count === 0} onClick={() => set(count - 1)}>−</button>
                  <output className="font-display font-semibold whitespace-nowrap tabular-nums sm:text-xl">{count} ใบ</output>
                  <button type="button" className={stepButton} aria-label={`เพิ่ม${type.name}`} disabled={count >= MAX_CARDS} onClick={() => set(count + 1)}>+</button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
