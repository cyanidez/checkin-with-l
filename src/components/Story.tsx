import { useEffect, useRef, useState } from 'react';
import { config } from '../config/wrapped.config';
import { CARD, drawCard } from '../lib/drawCard';
import { monthName } from '../lib/format';
import { letterSegments } from '../lib/letterL';
import type { Stats } from '../lib/stats';
import { textButton } from './classes';

interface Props { stats: Stats; lit: boolean[]; fanName: string }

const SLIDE_COUNT = 5;
const { member, year } = config;

// ขนาดใน story ใช้หน่วย cqw เพื่อให้ย่อขยายตามความกว้างการ์ด
const h1 = 'text-[11cqw] leading-[1.3] font-bold';
const h2 = 'text-[8cqw] leading-[1.35] font-bold';
const lead = 'text-[6cqw] font-semibold';

function LetterL({ lit }: { lit: boolean[] }) {
  return (
    <svg className="block w-full" viewBox="0 0 920 840" aria-hidden="true">
      {letterSegments(lit.length, 920, 840, 220).map((r, i) => (
        <rect
          key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={Math.min(16, r.w / 2, r.h / 2)}
          className={lit[i] ? 'animate-light-up fill-light motion-reduce:animate-none' : 'fill-unlit'} style={{ animationDelay: `${Math.min(i * 60, 1200)}ms` }}
        />
      ))}
    </svg>
  );
}

function CardPreview({ stats, lit, fanName }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let current = true;
    drawCard(ref.current!, stats, lit, fanName, () => current).catch(console.error);
    return () => { current = false; };
  }, [stats, lit, fanName]);
  return (
    <canvas
      ref={ref} className="absolute inset-0 size-full" width={CARD.width} height={CARD.height} role="img"
      aria-label={`การ์ดสรุป ไป ${stats.attended.length} จาก ${stats.total} งาน คิดเป็น ${stats.percent}%`}
    />
  );
}

export function Story(props: Props) {
  const { stats, lit, fanName } = props;
  const [slide, setSlide] = useState(0);
  const go = (step: number) => setSlide((s) => Math.min(SLIDE_COUNT - 1, Math.max(0, s + step)));

  const count = stats.attended.length;
  const peak = Math.max(...stats.byMonth);
  const peakMonths = stats.byMonth.flatMap((n, i) => (n === peak ? [monthName(i)] : []));

  return (
    <section className="story-size mx-auto sm:tall:sticky sm:tall:top-4 lg:tall:top-8" aria-label="Wrapped">
      <div
        className="@container relative aspect-9/16 cursor-pointer touch-manipulation overflow-hidden rounded-[20px] bg-pink select-none"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          go(e.clientX - box.left < box.width / 3 ? -1 : 1);
        }}
      >
        <div className="absolute inset-x-[7cqw] top-[3.5cqw] z-1 flex gap-[1.2cqw]" aria-hidden="true">
          {Array.from({ length: SLIDE_COUNT }, (_, i) => <i key={i} className={`h-1 flex-1 rounded-xs ${i <= slide ? 'bg-ink' : 'bg-unlit'}`} />)}
        </div>

        <div key={slide} aria-live="polite"
          className="flex h-full flex-col justify-end gap-[3cqw] px-[7.4cqw] pt-[16cqw] pb-[9cqw] text-[4.4cqw] leading-normal *:shrink-0 *:wrap-anywhere"
        >
          {slide === 0 && (
            <>
              <img
                src={member.photo} alt={member.stageName} width={1500} height={1500} draggable={false}
                className="absolute inset-x-0 top-0 aspect-square w-full object-cover"
              />
              <h1 className={h1}>ปี {year}<br />{fanName || 'คุณ'}ไปหา{member.nickname}<br />มากี่งาน?</h1>
              <p>{member.stageName} {member.fullName}</p>
            </>
          )}
          {slide === 1 && (
            <>
              <p className={lead}>ปีนี้ไปเจอ{member.nickname}มาแล้ว</p>
              <strong className="text-[58cqw] leading-none font-bold tracking-[-0.04em]">{count}</strong>
              <h2 className={h2}>งาน{count > 0 && ` รวม ${stats.dayCount} วัน`}</h2>
              <p>{count ? `งานแรกของปีคือ ${stats.attended[0].name}` : 'ติ๊กงานที่ไปมาในรายการ แล้วตัวเลขจะขึ้นตรงนี้'}</p>
            </>
          )}
          {slide === 2 && (
            <>
              <div className="relative mb-auto">
                <LetterL lit={lit} />
                <div className="absolute top-[14%] left-[31%]">
                  <strong className="block text-[24cqw] leading-[1.1] font-bold tracking-[-0.03em]">{stats.percent}%</strong>
                  <span className={lead}>ของ {stats.total} งาน</span>
                </div>
              </div>
              <h2 className={h2}>{stats.title}</h2>
              <p>ไฟหนึ่งแท่งคือหนึ่งงาน แท่งที่สว่างคืองานที่ไป</p>
            </>
          )}
          {slide === 3 && (count ? (
            <>
              <p className={lead}>ไปบ่อยสุดคืองาน</p>
              <h1 className={h1}>{stats.byType[0].label}</h1>
              <ul className="my-[4cqw] grid gap-[3.5cqw]">
                {stats.byType.slice(0, 5).map((t) => (
                  <li key={t.label} className="grid grid-cols-[1fr_auto] text-[5cqw]">
                    <span>{t.label}</span><b>{t.count}</b>
                    <i className="col-span-full h-[3cqw] rounded-[1cqw] bg-light" style={{ width: `${(t.count / stats.byType[0].count) * 100}%` }} />
                  </li>
                ))}
              </ul>
              {peakMonths.length <= 2 && <p>เดือนที่ไปเยอะสุดคือ{peakMonths.join('และ')} {peak} งาน</p>}
            </>
          ) : (
            <><h1 className={h1}>ยังไม่มีงานให้สรุป</h1><p>ติ๊กงานที่ไปมาในรายการก่อน</p></>
          ))}
          {slide === 4 && <CardPreview {...props} />}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between tabular-nums">
        <button type="button" className={textButton} onClick={() => go(-1)} disabled={slide === 0}>ก่อนหน้า</button>
        <span>{slide + 1} / {SLIDE_COUNT}</span>
        <button type="button" className={textButton} onClick={() => go(1)} disabled={slide === SLIDE_COUNT - 1}>ถัดไป</button>
      </div>
    </section>
  );
}
