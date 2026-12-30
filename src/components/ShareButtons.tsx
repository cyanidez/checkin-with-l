import { canShareImage, isLine, socialLinks } from '../lib/share';
import type { Stats } from '../lib/stats';
import { pillButton } from './classes';

interface Props {
  stats: Stats;
  /** เปิดเมนูแชร์ของเครื่องพร้อมรูป (ใน LINE จะเปิดหน้าต่างพาไปเบราว์เซอร์นอก) */
  onShareImage: () => void;
  onDownload: () => void;
}

export function ShareButtons({ stats, onShareImage, onDownload }: Props) {
  const viaDevice = canShareImage || isLine;
  const button = `${pillButton} flex items-center justify-center`;
  return (
    <div>
      <p className="mb-2 font-semibold">แชร์ไปที่</p>
      <div className="grid grid-cols-2 gap-2 @md:grid-cols-4">
        {socialLinks(stats).map(({ label, href }) =>
          viaDevice ? (
            <button key={label} type="button" className={button} onClick={onShareImage}>{label}</button>
          ) : (
            // บันทึกรูปให้พร้อมกับเปิดหน้าโพสต์ เพราะลิงก์โพสต์แนบรูปให้เองไม่ได้
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={button} onClick={onDownload}>{label}</a>
          ),
        )}
      </div>
      {!isLine && (
        <p className="mt-2 text-sm">
          {canShareImage
            ? 'เมนูแชร์ของเครื่องจะเปิดขึ้นพร้อมรูป เลือกแอปที่ต้องการได้เลย'
            : 'รูปจะถูกบันทึกลงเครื่องและเปิดหน้าโพสต์ให้ แนบรูปแล้วโพสต์ได้เลย'}
        </p>
      )}
    </div>
  );
}
