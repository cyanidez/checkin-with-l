import { config } from '../config/wrapped.config';
import { attendedDays } from './days';
import { formatDays, monthShortName } from './format';
import { formats, type Box, type CardOptions } from './formats';
import { letterSegments } from './letterL';
import type { Lights } from '../components/Story';
import { findPhoto } from './photos';
import type { Stats, Top } from './stats';
import { stickers, type StickerName } from './stickers';
import { bodyFont, colors, displayFont, typeColor } from './theme';

const ROW_HEIGHT = 60;

type Face = 400 | 600 | 'display';
const font = (face: Face, size: number) =>
  face === 'display' ? `600 ${size}px ${displayFont}` : `${face} ${size}px ${bodyFont}`;

/** ฟอนต์ถูกแบ่งไฟล์ตามภาษา ต้องโหลดทั้งไทยและละตินให้ครบก่อนวาด */
const loadFonts = () =>
  Promise.all(([400, 600, 'display'] as const).map((w) => document.fonts.load(font(w, 40), 'กขค ABC 123%')));

async function loadPhoto(id: string) {
  const image = new Image();
  image.src = findPhoto(id).full;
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

/** วาดสติกเกอร์โดยให้ (cx, cy) เป็นจุดกึ่งกลาง */
function drawSticker(ctx: CanvasRenderingContext2D, name: StickerName, color: string, cx: number, cy: number, size: number, degrees: number) {
  const { shapes, detail } = stickers[name];
  const paths = shapes.map((d) => new Path2D(d));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.scale(size / 100, size / 100);
  ctx.translate(-50, -50);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 14;
  paths.forEach((path) => ctx.stroke(path));
  ctx.fillStyle = color;
  paths.forEach((path) => ctx.fill(path));
  ctx.lineWidth = 4;
  ctx.stroke(new Path2D(detail));
  ctx.restore();
}

/** กล่องสรุปอันดับหนึ่ง เช่น เดือนหรือประเภทงานที่ไปเยอะสุด */
function drawTop(ctx: CanvasRenderingContext2D, title: string, top: Top, color: string, box: Box) {
  const padding = 24;
  const inner = box.w - padding * 2;
  const x = box.x + padding;
  panel(ctx, color, box);
  ctx.fillStyle = colors.ink;
  const count = `${top.count} งาน`;
  if (box.h > 180) {
    // กล่องสูง: เรียงลงมาทีละบรรทัด
    const middle = box.y + box.h / 2;
    fitText(ctx, title, x, middle - 52, inner, 600, 28);
    fitText(ctx, top.label, x, middle + 14, inner, 'display', 50);
    fitText(ctx, count, x, middle + 74, inner, 600, 40);
    return;
  }
  fitText(ctx, title, x, box.y + 46, inner, 600, 28);
  ctx.font = font(600, 36);
  const countWidth = ctx.measureText(count).width;
  ctx.fillText(count, box.x + box.w - padding - countWidth, box.y + 102);
  fitText(ctx, top.label, x, box.y + 102, inner - countWidth - 20, 'display', 44);
}

function panel(ctx: CanvasRenderingContext2D, color: string, { x, y, w, h }: Box) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();
}

/** ปฏิทินทั้งปี 6×2 เดือน จุดสี = วันที่ไปงาน คืนค่าความสูงที่ใช้ */
function drawCalendar(ctx: CanvasRenderingContext2D, stats: Stats, x: number, y: number, w: number) {
  const padding = 24;
  const gap = 18;
  const monthWidth = (w - padding * 2 - gap * 5) / 6;
  const cell = monthWidth / 7;
  const labelHeight = 36;
  const monthHeight = labelHeight + cell * 6;
  const height = padding * 2 + monthHeight * 2 + 12;

  const dayColors = new Map<string, string>();
  for (const event of stats.attended) {
    for (const day of attendedDays(event)) if (!dayColors.has(day)) dayColors.set(day, typeColor(event.type));
  }

  panel(ctx, colors.ink, { x, y, w, h: height });
  for (let month = 0; month < 12; month++) {
    const left = x + padding + (month % 6) * (monthWidth + gap);
    const top = y + padding + Math.floor(month / 6) * (monthHeight + 12);
    ctx.fillStyle = '#fff';
    ctx.font = font(600, 24);
    ctx.fillText(monthShortName(month), left, top + 20);

    const firstWeekday = new Date(config.year, month, 1).getDay();
    const dayCount = new Date(config.year, month + 1, 0).getDate();
    for (let day = 1; day <= dayCount; day++) {
      const slot = firstWeekday + day - 1;
      const iso = `${config.year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const color = dayColors.get(iso);
      ctx.fillStyle = color ?? '#454545';
      ctx.beginPath();
      ctx.arc(
        left + ((slot % 7) + 0.5) * cell, top + labelHeight + (Math.floor(slot / 7) + 0.5) * cell,
        cell * (color ? 0.48 : 0.26), 0, Math.PI * 2,
      );
      ctx.fill();
    }
  }
  return height;
}

function drawEvents(ctx: CanvasRenderingContext2D, stats: Stats, x: number, top: number, w: number, bottom: number) {
  const size = w < 800 ? 31 : 36;
  const maxRows = Math.floor((bottom - top) / ROW_HEIGHT);
  if (maxRows < 2) return;
  const overflow = stats.attended.length > maxRows;
  const rows = overflow ? stats.attended.slice(0, maxRows - 1) : stats.attended;
  ctx.fillStyle = colors.ink;
  let y = top + 42;
  for (const event of rows) {
    ctx.font = font(400, size - 2);
    const date = formatDays(attendedDays(event));
    const dateWidth = ctx.measureText(date).width;
    ctx.fillText(date, x + w - dateWidth, y);
    ctx.font = font(600, size);
    ctx.fillText(ellipsize(ctx, event.shortName ?? event.name, w - dateWidth - 32), x, y);
    y += ROW_HEIGHT;
  }
  if (overflow) {
    ctx.font = font(600, size);
    ctx.fillText(`และอีก ${stats.attended.length - rows.length} งาน`, x, y);
  }
}

/** ลดขนาดตัวอักษรจนพอดีความกว้าง */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, weight: Face, size: number) {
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

/** ตัว L จากแท่งไฟ มีรูปอยู่ในช่องว่าง */
function drawLetter(ctx: CanvasRenderingContext2D, photo: HTMLImageElement, lights: Lights, x: number, y: number, size: number) {
  const thickness = size * 0.2;
  letterSegments(lights.length, size, size, thickness).forEach((r, i) => {
    ctx.fillStyle = lights[i] ?? colors.unlit;
    ctx.beginPath();
    ctx.roundRect(x + r.x, y + r.y, r.w, r.h, Math.min(14, r.w / 2, r.h / 2));
    ctx.fill();
  });
  const inset = thickness + 12;
  const photoSize = size - inset;
  drawPhoto(ctx, photo, x + inset, y, photoSize, photoSize);
  drawSticker(ctx, 'star', colors.yellow, x + inset + photoSize * 0.1, y + photoSize * 0.13, size * 0.13, -14);
  drawSticker(ctx, 'bow', colors.hot, x + size * 0.94, y + photoSize * 0.98, size * 0.22, 8);
}

function drawHeading(ctx: CanvasRenderingContext2D, fanName: string, x: number, y: number, w: number) {
  ctx.fillStyle = colors.ink;
  ctx.font = font('display', 42);
  const heading = `${config.member.stageName} Wrapped ${config.year}`;
  ctx.fillText(heading, x, y);
  if (!fanName) return;
  const room = w - ctx.measureText(heading).width - 32;
  ctx.font = font(600, 36);
  const name = ellipsize(ctx, fanName, room);
  ctx.fillText(name, x + w - ctx.measureText(name).width, y);
}

/** % ตัวใหญ่ จำนวนงาน และฉายา โดย y คือเส้นฐานของตัวเลข */
function drawNumbers(ctx: CanvasRenderingContext2D, stats: Stats, x: number, y: number, w: number, size: number) {
  ctx.fillStyle = colors.ink;
  ctx.font = font('display', size);
  const percent = `${stats.percent}%`;
  ctx.fillText(percent, x - 6, y);
  const textX = x + ctx.measureText(percent).width + 28;
  const room = x + w - textX;
  fitText(ctx, `ไป ${stats.attended.length} จาก ${stats.total} งาน`, textX, y - size * 0.36, room, 600, 60);
  if (stats.dayCount) fitText(ctx, `รวม ${stats.dayCount} วัน`, textX, y - 4, room, 400, 44);
  fitText(ctx, stats.title, x, y + 96, w, 'display', 60);
}

function drawTops(ctx: CanvasRenderingContext2D, stats: Stats, month: Box, type: Box) {
  const none = { label: 'รอลุ้น', count: 0 };
  drawTop(ctx, 'เดือนที่ไปเยอะสุด', stats.topMonth ?? none, colors.sky, month);
  drawTop(ctx, 'ประเภทที่ไปเยอะสุด', stats.topType ?? none, colors.lime, type);
}

export async function drawCard(canvas: HTMLCanvasElement, stats: Stats, lights: Lights, options: CardOptions, isCurrent = () => true) {
  const [photo] = await Promise.all([loadPhoto(options.photo), loadFonts()]);
  if (!isCurrent()) return;

  const { width, height, letter, safe } = formats[options.format];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = colors.pink;
  ctx.fillRect(0, 0, width, height);

  const bottom = safe.y + safe.h;
  const isWide = width > height;
  // คอลัมน์ข้อมูล: แนวนอนอยู่ขวาของตัว L แนวตั้งใช้เต็มความกว้าง
  const x = isWide ? safe.x + letter + 50 : safe.x;
  const w = safe.x + safe.w - x;
  let y: number;

  drawHeading(ctx, options.fanName, x, safe.y + 40, w);
  if (isWide) {
    drawLetter(ctx, photo, lights, safe.x, (height - letter) / 2, letter);
    drawNumbers(ctx, stats, x, safe.y + 210, w, 170);
    y = safe.y + 336;
    const tile = (w - 16) / 2;
    drawTops(ctx, stats, { x, y, w: tile, h: 128 }, { x: x + tile + 16, y, w: tile, h: 128 });
    y += 128 + 16;
  } else {
    // สติกเกอร์ตกแต่งส่วนที่แอปอาจบัง
    const belowSafe = (bottom + height) / 2 + 10;
    drawSticker(ctx, 'heart', colors.sky, 170, safe.y / 2, 120, -14);
    drawSticker(ctx, 'star', colors.lime, 540, safe.y / 2 + 6, 105, 10);
    drawSticker(ctx, 'heart', colors.yellow, 900, safe.y / 2, 115, 12);
    drawSticker(ctx, 'star', colors.yellow, 200, belowSafe, 150, -10);
    drawSticker(ctx, 'bow', colors.hot, 540, belowSafe, 180, -6);
    drawSticker(ctx, 'heart', colors.sky, 880, belowSafe, 140, 12);

    const top = safe.y + 76;
    drawLetter(ctx, photo, lights, x, top, letter);
    const side = { x: x + letter + 32, w: w - letter - 32, h: (letter - 16) / 2 };
    drawTops(ctx, stats, { ...side, y: top }, { ...side, y: top + side.h + 16 });
    drawNumbers(ctx, stats, x, top + letter + 176, w, 200);
    y = top + letter + 176 + 124;
  }

  const footer = bottom - 8;
  if (options.calendar) y += drawCalendar(ctx, stats, x, y, w) + 10;
  drawEvents(ctx, stats, x, y, w, footer - 34);

  ctx.fillStyle = colors.ink;
  fitText(ctx, `ทำโดยแฟนคลับ ไม่ใช่เว็บทางการของ BNK48  ภาพ ${config.member.photoCredit}`, x, footer, w, 400, 26);
}

export async function cardFile(stats: Stats, lights: Lights, options: CardOptions) {
  const canvas = document.createElement('canvas');
  await drawCard(canvas, stats, lights, options);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('สร้างไฟล์ PNG ไม่ได้');
  return new File([blob], `l-bnk48-wrapped-${config.year}-${options.format}.png`, { type: 'image/png' });
}

/** รูปเป็น data URL สำหรับแสดงใน <img> ให้แตะค้างบันทึกได้ */
export async function cardImage(stats: Stats, lights: Lights, options: CardOptions) {
  const canvas = document.createElement('canvas');
  await drawCard(canvas, stats, lights, options);
  return canvas.toDataURL('image/png');
}
