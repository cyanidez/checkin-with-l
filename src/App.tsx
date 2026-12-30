import { useEffect, useMemo, useState } from 'react';
import { CardSection } from './components/CardSection';
import { primaryButton, textButton } from './components/classes';
import { CollectionPage } from './components/CollectionPage';
import { EventRow } from './components/EventRow';
import { Nav } from './components/Nav';
import { SaveDialog } from './components/SaveDialog';
import { Story } from './components/Story';
import { showCardsPage } from './config/cards.config';
import { config } from './config/wrapped.config';
import { cardFile, cardImage } from './lib/drawCard';
import { downloadFile, isLine, shareImage } from './lib/share';
import { getStats } from './lib/stats';
import { externalBrowserUrl, initial } from './lib/storage';
import { typeColor } from './lib/theme';
import { useEvents } from './lib/useEvents';
import { useView } from './lib/useView';

export function App() {
  const { saved, events, options, isModified, setOptions, setAttended, setCardCount, reset } = useEvents();
  const view = useView();
  const stats = useMemo(() => getStats(events, config), [events]);
  const lights = useMemo(() => events.map((e) => (e.attended ? typeColor(e.type) : null)), [events]);
  const card = useMemo(() => ({ ...options, fanName: options.fanName.trim() }), [options]);
  const [message, setMessage] = useState('');
  const [image, setImage] = useState('');

  async function run(action: () => Promise<void>, success = '') {
    try {
      await action();
      setMessage(success);
    } catch {
      setMessage('สร้างรูปไม่สำเร็จ ลองใหม่อีกครั้ง');
    }
  }

  const openDialog = () => run(async () => setImage(await cardImage(stats, lights, card)));
  const download = () => run(async () => downloadFile(await cardFile(stats, lights, card)), 'บันทึกรูปแล้ว');
  const share = () => run(async () => shareImage(await cardFile(stats, lights, card), stats));

  useEffect(() => {
    const timer = setTimeout(() => setMessage(''), 5000);
    return () => clearTimeout(timer);
  }, [message]);

  // เพิ่งส่งต่อมาจาก LINE: เปิดหน้าต่างบันทึกให้เลย ไม่ต้องเลื่อนหาปุ่มอีกรอบ
  useEffect(() => {
    if (initial.fromLink) void openDialog();
  }, []);

  return (
    <>
      {showCardsPage && <Nav view={view} />}
      {view === 'cards' ? (
        <CollectionPage cards={saved.cards ?? {}} initialPhoto={options.photo} onChange={setCardCount} />
      ) : (
        <main className="mx-auto grid max-w-[1080px] items-start gap-10 px-4 pt-4 pb-16 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-8 sm:px-6 lg:gap-14 lg:pt-8 2xl:max-w-[1240px]">
          <Story stats={stats} lights={lights} options={card} />

          <div className="grid min-w-0 gap-8">
            <section aria-labelledby="events-title" className="grid gap-5">
              <header>
                <h2 id="events-title" className="font-display text-[2rem] leading-[1.3] font-semibold lg:text-[2.5rem]">ไปงานไหนมาบ้าง</h2>
                <p className="text-lg">ติ๊กงานที่ไป แล้วดูตัว L เปลี่ยนสี</p>
              </header>
              {events.length ? (
                <ul className="grid gap-2">
                  {events.map((e) => (
                    <EventRow key={e.id} event={e} onChange={(attended) => setAttended(e.id, attended)} />
                  ))}
                </ul>
              ) : <p className="py-6">ยังไม่มีงานในรายการ</p>}
              {isModified && (
                <button
                  type="button" className={`${textButton} justify-self-start`}
                  onClick={() => { if (confirm('ล้างงานที่ติ๊กไว้ทั้งหมด?')) reset(); }}
                >ล้างที่ติ๊กไว้</button>
              )}

              <div className="sticky bottom-3 z-10 flex items-center justify-between gap-2 rounded-[28px] bg-ink p-3 text-white">
                <p className="pl-2 leading-tight">
                  <strong className="block font-display text-2xl leading-tight font-semibold text-pink">{stats.percent}%</strong>
                  <span className="text-sm">{stats.attended.length}/{stats.total} งาน</span>
                </p>
                <a href="#card" className={`${primaryButton} flex items-center`}>ดูการ์ดของฉัน</a>
              </div>
            </section>

            <CardSection
              stats={stats} lights={lights} options={options} message={message} onChange={setOptions}
              onDownload={isLine ? openDialog : download} onShareImage={isLine ? openDialog : share}
            />
          </div>
        </main>
      )}

      {image && (
        <SaveDialog
          image={image} externalUrl={isLine ? externalBrowserUrl(saved) : undefined} stats={stats}
          onDownload={download} onShare={share} onClose={() => setImage('')}
        />
      )}
    </>
  );
}
