import type { CSSProperties } from 'react';
import type { cardTypes } from '../config/cards.config';
import { config } from '../config/wrapped.config';
import type { CardType } from '../lib/cards';
import type { Photo } from '../lib/photos';
import { tiltHandlers } from '../lib/tilt';

const { member } = config;
const tilt = tiltHandlers(14);

/** สัญลักษณ์ประจำประเภท วาดในกรอบ 24×24 */
const emblems: Record<CardType, string> = {
  center: 'M3 20 1 6l6 5 5-8 5 8 6-5-2 14z',
  ur: 'M6 3h12l5 7-11 12L1 10z',
  ssr: 'm12 1 3.2 7.3 7.8.8-5.9 5.3 1.7 7.8L12 18.2l-6.8 4 1.7-7.8L1 9.1l7.8-.8z',
  normal: 'M12 21C5 16 1 12 1 7.500A5.800 5.800 0 0 1 12 5a5.800 5.800 0 0 1 11 2.500C23 12 19 16 12 21z',
};
const SPARKLE = 'M12 0c1 8 4 11 12 12-8 1-11 4-12 12-1-8-4-11-12-12 8-1 11-4 12-12z';
/** ตำแหน่งประกายรอบกรอบรูป (หน่วย % ของการ์ด) หลบหน้าและลายน้ำมุมซ้ายล่างของรูป */
const sparkles = [
  { left: '3%', top: '13%', width: '13%' },
  { left: '86%', top: '20%', width: '9%' },
  { left: '84%', top: '56%', width: '14%' },
];

function Icon({ path, className, style }: { path: string; className: string; style?: CSSProperties }) {
  return <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"><path d={path} /></svg>;
}

/** ขนาดในการ์ดใช้หน่วย cqw ทั้งหมด การ์ดจึงได้สัดส่วนเดิมทุกขนาดจอ */
export function TradeCard({ type, photo }: { type: (typeof cardTypes)[number]; photo: Photo }) {
  return (
    <div className="@container" {...tilt}>
      <article className={`trade-card card-${type.id}`} aria-label={`${type.name} ${photo.name}`}>
        <header className="flex items-center justify-between px-[1cqw]">
          <strong className="font-display text-[10cqw] leading-[1.3] font-semibold">{type.label}</strong>
          <Icon path={emblems[type.id]} className="w-[10cqw] fill-current" />
        </header>
        <img src={photo.medium} alt={`${member.stageName} ${photo.name}`} width={640} height={640} draggable={false} />
        {type.id !== 'normal' && sparkles.map((style, i) => (
          <Icon key={i} path={SPARKLE} className="sparkle" style={{ ...style, animationDelay: `${i * -0.9}s` }} />
        ))}
        <div className="trade-plate">
          <strong className="font-display text-[13cqw] leading-[1.2] font-semibold">{member.stageName}</strong>
          <span className="text-[6.8cqw] leading-[1.4] font-semibold">{member.fullName}</span>
          <span className="mt-[2cqw] flex justify-center gap-[2cqw] text-[6.6cqw] leading-[1.3] font-bold whitespace-nowrap">
            <span className="trade-chip">{member.team}</span>
            <span className="trade-chip">{member.generation}</span>
          </span>
        </div>
        <span className="trade-song grid min-h-[3.2em] place-items-center text-[6.8cqw] leading-[1.3] font-semibold wrap-anywhere">{photo.name}</span>
      </article>
    </div>
  );
}
