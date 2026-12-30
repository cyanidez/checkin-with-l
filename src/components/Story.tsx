import { useState } from 'react';
import { config } from '../config/wrapped.config';
import { monthShortName } from '../lib/format';
import { letterSegments } from '../lib/letterL';
import { findPhoto } from '../lib/photos';
import type { Stats } from '../lib/stats';
import type { CardOptions } from '../lib/formats';
import { CardPreview } from './CardPreview';
import { pillButton } from './classes';
import { Sticker } from './Sticker';

/** สีของแต่ละงานเรียงตามวันที่ null = ไม่ได้ไป */
export type Lights = (string | null)[];

interface Props { stats: Stats; lights: Lights; options: CardOptions }

const slideColors = ['bg-pink', 'bg-yellow', 'bg-ink text-white', 'bg-lime', 'bg-sky', 'bg-pink'];
const SLIDE_COUNT = slideColors.length;
const { member, year } = config;

// ขนาดใน story ใช้หน่วย cqw เพื่อให้ย่อขยายตามความกว้างการ์ด
const h1 = 'font-display text-[11.5cqw] leading-[1.3] font-semibold';
const h2 = 'font-display text-[8cqw] leading-[1.35] font-semibold';
const lead = 'text-[6cqw] font-semibold';

function LetterL({ lights }: { lights: Lights }) {
  return (
    <svg className="block w-full" viewBox="0 0 920 840" aria-hidden="true">
      {letterSegments(lights.length, 920, 840, 220).map((r, i) => (
        <rect
          key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={Math.min(16, r.w / 2, r.h / 2)}
          className={lights[i] ? 'animate-light-up motion-reduce:animate-none' : 'fill-white/20'} style={{ fill: lights[i] ?? undefined, animationDelay: `${Math.min(i * 60, 1200)}ms` }}
        />
      ))}
    </svg>
  );
}

export function Story(props: Props) {
  const { stats, lights } = props;
  const fanName = props.options.fanName.trim();
  const [slide, setSlide] = useState(0);
  const go = (step: number) => setSlide((s) => Math.min(SLIDE_COUNT - 1, Math.max(0, s + step)));

  const count = stats.attended.length;

  return (
    <section className="story-size mx-auto sm:tall:sticky sm:tall:top-4 lg:tall:top-8" aria-label="Wrapped">
      <div
        className={`@container relative aspect-9/16 cursor-pointer touch-manipulation overflow-hidden rounded-[28px] select-none ${slideColors[slide]}`}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          go(e.clientX - box.left < box.width / 3 ? -1 : 1);
        }}
      >
        <div className="absolute inset-x-[7cqw] top-[3.5cqw] z-1 flex gap-[1.2cqw]" aria-hidden="true">
          {Array.from({ length: SLIDE_COUNT }, (_, i) => <i key={i} className={`h-1 flex-1 rounded-xs bg-current ${i <= slide ? '' : 'opacity-25'}`} />)}
        </div>

        <div key={slide} aria-live="polite"
          className="flex h-full flex-col justify-end gap-[3cqw] px-[7.4cqw] pt-[16cqw] pb-[9cqw] text-[4.4cqw] leading-normal *:shrink-0 *:wrap-anywhere"
        >
          {slide === 0 && (
            <>
              <img
                src={findPhoto(props.options.photo).full} alt={member.stageName} width={1500} height={1500} draggable={false}
                className="absolute inset-x-0 top-0 aspect-square w-full object-cover"
              />
              <Sticker name="star" className="top-[12cqw] left-[6cqw] w-[17cqw] -rotate-12 text-yellow" />
              <Sticker name="heart" className="top-[50cqw] right-[5cqw] w-[13cqw] rotate-12 text-sky" />
              <Sticker name="bow" className="top-[86cqw] right-[5cqw] w-[28cqw] rotate-6 text-hot" />
              <h1 className={h1}>ปี {year}<br />{fanName || 'คุณ'}ไปหา{member.nickname}<br />มากี่งาน?</h1>
              <p>{member.stageName} {member.fullName}</p>
            </>
          )}
          {slide === 1 && (
            <>
              <Sticker name="bow" className="top-[16cqw] right-[8cqw] w-[38cqw] rotate-12 text-hot" />
              <Sticker name="heart" className="top-[17cqw] left-[9cqw] w-[20cqw] -rotate-12 text-pink" />
              <p className={lead}>ปีนี้ไปเจอ{member.nickname}มาแล้ว</p>
              <strong className="font-display text-[58cqw] leading-none font-semibold tracking-[-0.03em] text-hot">{count}</strong>
              <h2 className={h2}>งาน{count > 0 && ` รวม ${stats.dayCount} วัน`}</h2>
              <p>{count ? `งานแรกของปีคือ ${stats.attended[0].name}` : 'ติ๊กงานที่ไปมาในรายการ แล้วตัวเลขจะขึ้นตรงนี้'}</p>
            </>
          )}
          {slide === 2 && (
            <>
              <div className="relative mb-auto">
                <LetterL lights={lights} />
                <div className="absolute top-[14%] left-[31%]">
                  <strong className="block font-display text-[24cqw] leading-[1.1] font-semibold tracking-[-0.03em] text-pink">{stats.percent}%</strong>
                  <span className={lead}>ของ {stats.total} งาน</span>
                </div>
              </div>
              <h2 className={h2}>{stats.title}</h2>
              <p>ไฟหนึ่งแท่งคือหนึ่งงาน แท่งที่มีสีคืองานที่ไป</p>
            </>
          )}
          {(slide === 3 || slide === 4) && !count && (
            <><h1 className={h1}>ยังไม่มีงานให้สรุป</h1><p>ติ๊กงานที่ไปมาในรายการก่อน</p></>
          )}
          {slide === 3 && stats.topType && (
            <>
              <Sticker name="star" className="top-[13cqw] right-[8cqw] w-[32cqw] rotate-12 text-yellow" />
              <Sticker name="heart" className="top-[17cqw] left-[10cqw] w-[20cqw] -rotate-12 text-hot" />
              <p className={lead}>ประเภทงานที่ไปเยอะสุด</p>
              <h1 className={h1}>{stats.topType.label}</h1>
              <p className={lead}>{stats.topType.count} งาน</p>
              <ul className="mt-[4cqw] grid gap-[3.5cqw]">
                {stats.byType.slice(0, 4).map((t) => (
                  <li key={t.label} className="grid grid-cols-[1fr_auto] text-[5cqw]">
                    <span>{t.label}</span><b>{t.count}</b>
                    <i className="col-span-full h-[3cqw] rounded-full bg-ink" style={{ width: `${(t.count / stats.byType[0].count) * 100}%` }} />
                  </li>
                ))}
              </ul>
            </>
          )}
          {slide === 4 && stats.topMonth && (
            <>
              <p className={lead}>เดือนที่ไปเยอะสุด</p>
              <h1 className={h1}>{stats.topMonth.label}</h1>
              <p className={lead}>{stats.topMonth.count} งาน</p>
              <ul className="mt-[2cqw] grid gap-[1.6cqw]">
                {stats.byMonth.map((n, i) => (
                  <li key={i} className="grid grid-cols-[11cqw_1fr_6cqw] items-center text-[4.2cqw] leading-[1.3]">
                    <span>{monthShortName(i)}</span>
                    <i
                      className={`h-[3.4cqw] rounded-full ${n === stats.topMonth!.count ? 'bg-hot' : 'bg-ink'}`}
                      style={{ width: `${(n / stats.topMonth!.count) * 100}%` }}
                    />
                    <b className="text-right">{n}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
          {slide === 5 && <CardPreview {...props} className="absolute inset-0 size-full object-contain" />}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between tabular-nums">
        <button type="button" className={pillButton} onClick={() => go(-1)} disabled={slide === 0}>ก่อนหน้า</button>
        <span>{slide + 1} / {SLIDE_COUNT}</span>
        <button type="button" className={pillButton} onClick={() => go(1)} disabled={slide === SLIDE_COUNT - 1}>ถัดไป</button>
      </div>
    </section>
  );
}
