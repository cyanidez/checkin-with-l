import { planCard } from '../lib/cardLayout';
import { formats, type CardOptions, type FormatName } from '../lib/formats';
import type { Stats } from '../lib/stats';
import { CardPreview } from './CardPreview';
import { checkbox, field, primaryButton } from './classes';
import { PhotoPicker } from './PhotoPicker';
import { ShareButtons } from './ShareButtons';
import type { Lights } from './Story';

interface Props {
  stats: Stats;
  lights: Lights;
  options: CardOptions;
  /** ผลการบันทึก/แชร์ล่าสุด */
  message: string;
  onChange: (change: Partial<CardOptions>) => void;
  onDownload: () => void;
  onShareImage: () => void;
}

export function CardSection({ stats, lights, options, message, onChange, onDownload, onShareImage }: Props) {
  const calendarHidden = options.calendar && !planCard(stats, options).calendar;
  return (
    <section id="card" aria-labelledby="card-title" className="@container scroll-mt-4 rounded-[28px] bg-yellow p-5">
      <h2 id="card-title" className="font-display text-[1.75rem] leading-[1.3] font-semibold">การ์ด Wrapped ของฉัน</h2>
      <div className="mt-4">
        <PhotoPicker value={options.photo} onChange={(photo) => onChange({ photo })} />
      </div>
      <div className="mt-4 grid items-center gap-5 @md:grid-cols-[minmax(0,1fr)_180px]">
        <div className="grid gap-4">
          <label className="grid gap-1 font-semibold">ชื่อบนการ์ด
            <input
              className={field} value={options.fanName} maxLength={30} placeholder="ไม่ใส่ก็ได้"
              onChange={(e) => onChange({ fanName: e.target.value })}
            />
          </label>
          <fieldset>
            <legend className="mb-1 font-semibold">ขนาดรูป</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(formats) as FormatName[]).map((name) => (
                <label
                  key={name}
                  className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-ink bg-white px-4 font-semibold has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-hot"
                >
                  <input
                    type="radio" name="format" className="sr-only" checked={options.format === name}
                    onChange={() => onChange({ format: name })}
                  />
                  {formats[name].label}
                </label>
              ))}
            </div>
            <p className="mt-1.5 text-sm">{formats[options.format].width}×{formats[options.format].height} พิกเซล</p>
          </fieldset>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
            <input className={checkbox} type="checkbox" checked={options.calendar} onChange={(e) => onChange({ calendar: e.target.checked })} />
            แสดงปฏิทินทั้งปี
          </label>
          {calendarHidden && <p className="-mt-3 text-sm">งานเยอะจนปฏิทินไม่พอที่ในขนาดนี้ รูปจะมีรายการงานครบโดยไม่มีปฏิทิน</p>}
        </div>
        <CardPreview stats={stats} lights={lights} options={options} className="mx-auto max-h-80 max-w-full rounded-xl" />
      </div>
      <div className="mt-5 grid gap-4">
        <button type="button" className={primaryButton} onClick={onDownload}>บันทึกรูป PNG</button>
        <p role="status" className="text-center font-semibold empty:-mb-4">{message}</p>
        <ShareButtons stats={stats} onShareImage={onShareImage} onDownload={onDownload} />
      </div>
    </section>
  );
}
