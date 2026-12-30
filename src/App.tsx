import { useMemo, useState } from 'react';
import { field, primaryButton, textButton } from './components/classes';
import { EventRow } from './components/EventRow';
import { Story } from './components/Story';
import { config } from './config/wrapped.config';
import { downloadCard } from './lib/drawCard';
import { getStats } from './lib/stats';
import { useEvents } from './lib/useEvents';

export function App() {
  const { events, fanName, isModified, setFanName, setAttended, reset } = useEvents();
  const stats = useMemo(() => getStats(events, config), [events]);
  const lit = useMemo(() => events.map((e) => e.attended !== false), [events]);
  const [message, setMessage] = useState('');

  async function run(action: () => Promise<void>, success: string, failure: string) {
    try {
      await action();
      setMessage(success);
    } catch {
      setMessage(failure);
    }
  }

  return (
    <main className="mx-auto grid max-w-[1080px] items-start gap-10 px-4 pt-4 pb-16 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8 sm:px-6 lg:gap-14 lg:pt-8 2xl:max-w-[1240px]">
      <Story stats={stats} lit={lit} fanName={fanName.trim()} />

      <section className="grid min-w-0 gap-6" aria-labelledby="events-title">
        <header>
          <h2 id="events-title" className="text-[1.75rem] leading-[1.3] lg:text-[2rem] font-bold">ไปงานไหนมาบ้าง</h2>
          <p className="text-lg">ไป {stats.attended.length} จาก {stats.total} งาน คิดเป็น {stats.percent}%{stats.dayCount > 0 && ` รวม ${stats.dayCount} วัน`}</p>
        </header>

        <label className="grid gap-1 font-semibold">ชื่อบนการ์ด
          <input className={field} value={fanName} onChange={(e) => setFanName(e.target.value)} maxLength={30} placeholder="ไม่ใส่ก็ได้" />
        </label>

        {events.length ? (
          <ul className="border-t border-line">
            {events.map((e) => (
              <EventRow key={e.id} event={e} onChange={(attended) => setAttended(e.id, attended)} />
            ))}
          </ul>
        ) : <p className="py-6 text-muted">ยังไม่มีงานในรายการ</p>}

        <button
          type="button" className={primaryButton}
          onClick={() => run(() => downloadCard(stats, lit, fanName.trim()), 'ดาวน์โหลดรูปแล้ว', 'สร้างรูปไม่สำเร็จ ลองใหม่อีกครั้ง')}
        >ดาวน์โหลดรูป PNG</button>

        <div className="-ml-3 flex flex-wrap gap-x-3 gap-y-1">
          <button
            type="button" className={textButton}
            onClick={() => run(
              () => navigator.clipboard.writeText(JSON.stringify(events, null, 2)),
              'คัดลอกแล้ว นำไปแทนค่า events ใน src/config/wrapped.config.ts ได้เลย',
              'คัดลอกไม่สำเร็จ เบราว์เซอร์ไม่อนุญาต',
            )}
          >คัดลอกรายการเป็น config</button>
          {isModified && (
            <button type="button" className={textButton} onClick={() => { if (confirm('ล้างงานที่ติ๊กไว้ทั้งหมด?')) reset(); }}>
              ล้างที่ติ๊กไว้
            </button>
          )}
        </div>
        <p role="status" className="min-h-6">{message}</p>
      </section>
    </main>
  );
}
