import { config } from '../config/wrapped.config';
import type { Stats } from './stats';

export const isLine = /\bLine\//i.test(navigator.userAgent);

/** มือถือที่ส่งไฟล์รูปเข้าแอปอื่น (IG, TikTok, X, LINE ฯลฯ) ผ่านเมนูแชร์ของเครื่องได้ */
export const canShareImage =
  !isLine &&
  matchMedia('(pointer: coarse)').matches &&
  Boolean(navigator.canShare?.({ files: [new File([''], 'card.png', { type: 'image/png' })] }));

const siteUrl = () => location.origin + location.pathname;

export const shareText = (stats: Stats) =>
  `ปี ${config.year} ไปหา${config.member.nickname}มา ${stats.attended.length} จาก ${stats.total} งาน (${stats.percent}%) #LBNK48`;

export async function shareImage(file: File, stats: Stats) {
  try {
    await navigator.share({ files: [file], text: `${shareText(stats)} ${siteUrl()}` });
  } catch (error) {
    // ผู้ใช้กดปิดเมนูแชร์เอง ไม่ถือว่าผิดพลาด
    if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
  }
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** หน้าโพสต์ของแต่ละเว็บ แนบรูปให้อัตโนมัติไม่ได้ (TikTok ใส่ข้อความให้ไม่ได้ด้วย) */
export function socialLinks(stats: Stats) {
  const query = (params: Record<string, string>) => new URLSearchParams(params).toString();
  const url = siteUrl();
  const text = shareText(stats);
  return [
    { label: 'X', href: `https://x.com/intent/post?${query({ text, url })}` },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?${query({ u: url })}` },
    { label: 'TikTok', href: 'https://www.tiktok.com/upload' },
    { label: 'LINE', href: `https://social-plugins.line.me/lineit/share?${query({ url, text })}` },
  ];
}
