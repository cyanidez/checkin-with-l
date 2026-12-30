import { useEffect, useRef } from 'react';
import type { Stats } from '../lib/stats';
import { primaryButton, textButton } from './classes';
import { ShareButtons } from './ShareButtons';

interface Props {
  /** data URL ของรูป */
  image: string;
  /** มีค่าเมื่ออยู่ใน LINE ซึ่งโหลดไฟล์ตรง ๆ ไม่ได้ */
  externalUrl?: string;
  stats: Stats;
  onDownload: () => void;
  onShare: () => void;
  onClose: () => void;
}

export function SaveDialog({ image, externalUrl, stats, onDownload, onShare, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref} onCancel={onClose} aria-labelledby="save-title"
      className="m-auto w-[min(100%-2rem,26rem)] rounded-[28px] bg-paper p-5 text-ink backdrop:bg-ink/70"
    >
      <div className="grid gap-4 text-center">
        <h2 id="save-title" className="font-display text-2xl font-semibold">การ์ดของคุณพร้อมแล้ว</h2>
        <img src={image} alt="การ์ดสรุป Wrapped" className="mx-auto max-h-[40svh] w-auto max-w-full rounded-lg" />
        {externalUrl ? (
          <>
            <a href={externalUrl} className={`${primaryButton} flex items-center justify-center`}>เปิดในเบราว์เซอร์เพื่อบันทึกหรือแชร์</a>
            <p>LINE โหลดไฟล์ตรง ๆ ไม่ได้ งานที่ติ๊กไว้จะตามไปด้วย หรือลองแตะค้างที่รูปแล้วเลือกบันทึก</p>
          </>
        ) : (
          <>
            <button type="button" className={primaryButton} onClick={onDownload}>บันทึกรูป PNG</button>
            <ShareButtons stats={stats} onShareImage={onShare} onDownload={onDownload} />
          </>
        )}
        <button type="button" className={textButton} onClick={onClose}>ปิด</button>
      </div>
    </dialog>
  );
}
