import { config } from '../config/wrapped.config';
import { attendedDays } from './days';
import { formatDays } from './format';
import { letterSegments } from './letterL';
import type { Stats } from './stats';
import { colors, fontFamily } from './theme';

export const CARD = { width: 1080, height: 1920 };
const MARGIN = 80;
const MAX_ROWS = 6;
const LETTER = { top: 180, height: 880, thickness: 200 };

const font = (weight: 400 | 600 | 700, size: number) => `${weight} ${size}px ${fontFamily}`;

/** ฟอนต์ถูกแบ่งไฟล์ตามภาษา ต้องโหลดทั้งไทยและละตินให้ครบก่อนวาด */
const loadFonts = () =>
  Promise.all(([400, 600, 700] as const).map((w) => document.fonts.load(font(w, 40), 'กขค ABC 123%')));

async function loadPhoto() {
  const image = new Image();
  image.src = config.member.photo;
  await image.decode();
  return image;
}

/** วาดรูปให้เต็มกรอบ ส่วนเกินตัดออกจากด้านบน เพื่อให้เครดิตที่มุมล่างของรูปยังอยู่ */
function drawPhoto(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, (image.naturalWidth - sw) / 2, image.naturalHeight - sh, sw, sh, x, y, w, h);
  ctx.restore();
}

/** ลดขนาดตัวอักษรจนพอดีความกว้าง */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, weight: 400 | 600 | 700, size: number) {
  ctx.font = font(weight, size);
  const width = ctx.measureText(text).width;
  if (width > maxWidth) ctx.font = font(weight, Math.floor((size * maxWidth) / width));
  ctx.fillText(text, x, y);
}

/** ตัดข้อความที่ยาวเกินด้วย … โดยไม่ตัดกลางสระ/วรรณยุกต์ไทย */
function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const chars = [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
  while (chars.length && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars.pop();
  return `${chars.join('').trimEnd()}…`;
}

export async function drawCard(canvas: HTMLCanvasElement, stats: Stats, lit: boolean[], fanName: string, isCurrent = () => true) {
  const [photo] = await Promise.all([loadPhoto(), loadFonts()]);
  if (!isCurrent()) return;

  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const ctx = canvas.getContext('2d')!;
  const right = CARD.width - MARGIN;
  const contentWidth = CARD.width - MARGIN * 2;

  ctx.fillStyle = colors.pink;
  ctx.fillRect(0, 0, CARD.width, CARD.height);

  // หัวการ์ด
  ctx.fillStyle = colors.ink;
  ctx.font = font(700, 44);
  const heading = `${config.member.stageName} Wrapped ${config.year}`;
  ctx.fillText(heading, MARGIN, 130);
  if (fanName) {
    const room = contentWidth - ctx.measureText(heading).width - 40;
    ctx.font = font(600, 38);
    ctx.textAlign = 'right';
    ctx.fillText(ellipsize(ctx, fanName, room), right, 130);
    ctx.textAlign = 'left';
  }

  // ตัว L จากแท่งไฟ
  letterSegments(lit.length, contentWidth, LETTER.height, LETTER.thickness).forEach((r, i) => {
    ctx.fillStyle = lit[i] ? colors.light : colors.unlit;
    ctx.beginPath();
    ctx.roundRect(MARGIN + r.x, LETTER.top + r.y, r.w, r.h, Math.min(16, r.w / 2, r.h / 2));
    ctx.fill();
  });

  // รูปในช่องว่างของตัว L
  const inset = LETTER.thickness + 14;
  drawPhoto(ctx, photo, MARGIN + inset, LETTER.top, contentWidth - inset, LETTER.height - inset);

  // ตัวเลขสรุป
  ctx.fillStyle = colors.ink;
  ctx.font = font(700, 210);
  const percent = `${stats.percent}%`;
  ctx.fillText(percent, MARGIN - 8, 1265);
  const textX = MARGIN + ctx.measureText(percent).width + 32;
  fitText(ctx, `ไป ${stats.attended.length} จาก ${stats.total} งาน`, textX, 1190, right - textX, 600, 64);
  if (stats.dayCount) fitText(ctx, `รวม ${stats.dayCount} วัน`, textX, 1262, right - textX, 400, 46);

  // ฉายา + รายชื่องาน
  fitText(ctx, stats.title, MARGIN, 1375, contentWidth, 700, 66);
  const overflow = stats.attended.length > MAX_ROWS;
  const rows = overflow ? stats.attended.slice(0, MAX_ROWS - 1) : stats.attended;
  let y = 1455;
  for (const event of rows) {
    ctx.font = font(400, 36);
    const date = formatDays(attendedDays(event));
    const dateWidth = ctx.measureText(date).width;
    ctx.textAlign = 'right';
    ctx.fillText(date, right, y);
    ctx.textAlign = 'left';
    ctx.font = font(600, 38);
    ctx.fillText(ellipsize(ctx, event.shortName ?? event.name, contentWidth - dateWidth - 40), MARGIN, y);
    y += 66;
  }
  if (overflow) {
    ctx.font = font(600, 38);
    ctx.fillText(`และอีก ${stats.attended.length - rows.length} งาน`, MARGIN, y);
  }

  ctx.font = font(400, 30);
  ctx.fillText(`ทำโดยแฟนคลับ ไม่ใช่เว็บทางการของ BNK48  ภาพ ${config.member.photoCredit}`, MARGIN, CARD.height - 65);
}

export async function downloadCard(stats: Stats, lit: boolean[], fanName: string) {
  const canvas = document.createElement('canvas');
  await drawCard(canvas, stats, lit, fanName);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('สร้างไฟล์ PNG ไม่ได้');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `l-bnk48-wrapped-${config.year}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
