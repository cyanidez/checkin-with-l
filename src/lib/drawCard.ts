import { config } from '../config/wrapped.config';
import { attendedDays } from './days';
import { COMPACT_LETTER, COMPACT_SIDE, planCard, type ListEvent, type MonthList } from './cardLayout';
import { formatDayNumbers, monthName, monthShortName } from './format';
import { formats, type Box, type CardOptions } from './formats';
import { letterSegments } from './letterL';
import type { Lights } from '../components/Story';
import { findPhoto } from './photos';
import type { Stats, Top } from './stats';
import { stickers, type StickerName } from './stickers';
import { bodyFont, colors, displayFont, typeColor } from './theme';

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
  const padding = box.w < 260 ? 18 : 24;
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

/** ปฏิทินทั้งปี 6×2 เดือน จุดสี = วันที่ไปงาน */
function drawCalendar(ctx: CanvasRenderingContext2D, stats: Stats, box: Box) {
  const { x, y, w } = box;
  const padding = 24;
  const gap = 18;
  const monthWidth = (w - padding * 2 - gap * 5) / 6;
  const cell = monthWidth / 7;
  const labelHeight = 36;
  const monthHeight = labelHeight + cell * 6;

  const dayColors = new Map<string, string>();
  for (const event of stats.attended) {
    for (const day of attendedDays(event)) if (!dayColors.has(day)) dayColors.set(day, typeColor(event.type));
  }

  panel(ctx, colors.ink, box);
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
}

/** รายการงานแยกตามเดือน: กล่องขาวหัวดำ หนึ่งกล่องต่อเดือน */
function drawMonths(ctx: CanvasRenderingContext2D, { size, row, blocks }: MonthList) {
  const inset = size * 0.45;
  const radius = size * 0.5;
  const baseline = (y: number) => y + row / 2 + size * 0.33;
  const dayLabel = ({ event }: ListEvent, month: number) => formatDayNumbers(attendedDays(event), month);
  ctx.font = font(600, size * 0.86);
  const labels = blocks.flatMap((b) => b.events.map((e) => ctx.measureText(dayLabel(e, b.month)).width));
  const dayWidth = Math.min(blocks[0].w * 0.3, Math.max(size * 2, ...labels) + size * 0.63);

  for (const { x, y, w, h, month, count, continued, events } of blocks) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fill();
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    ctx.roundRect(x, y, w, row, [radius, radius, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = font('display', size * 0.92);
    ctx.fillText(monthName(month) + (continued ? ' (ต่อ)' : ''), x + inset, baseline(y));
    ctx.fillStyle = colors.pink;
    const total = `${count} งาน`;
    ctx.fillText(total, x + w - inset - ctx.measureText(total).width, baseline(y));

    for (const item of events) {
      ctx.fillStyle = typeColor(item.event.type);
      ctx.beginPath();
      ctx.roundRect(x + inset, item.y + row / 2 - size * 0.6, dayWidth, size * 1.2, size * 0.3);
      ctx.fill();
      ctx.fillStyle = colors.ink;
      ctx.textAlign = 'center';
      fitText(ctx, dayLabel(item, month), x + inset + dayWidth / 2, baseline(item.y), dayWidth - size * 0.27, 600, size * 0.86);
      ctx.textAlign = 'left';

      // ชื่อยาว: ย่อตัวได้ไม่เกิน 15% ก่อนแล้วค่อยตัดด้วย …
      const name = item.event.shortName ?? item.event.name;
      const nameX = x + inset * 2 + dayWidth;
      const room = x + w - inset - nameX;
      ctx.font = font(600, size);
      const scale = Math.max(0.85, Math.min(1, room / ctx.measureText(name).width));
      ctx.font = font(600, size * scale);
      ctx.fillText(ellipsize(ctx, name, room), nameX, baseline(item.y));
    }
  }
}

/** ลดขนาดตัวอักษรจนพอดีความกว้าง */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, weight: Face, size: number) {
  ctx.font = font(weight, size);
  const width = ctx.measureText(text).width;
  if (width > maxWidth) ctx.font = font(weight, (size * maxWidth) / width);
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
function drawNumbers(ctx: CanvasRenderingContext2D, stats: Stats, x: number, y: number, w: number, size: number, isCompact = false) {
  ctx.fillStyle = colors.ink;
  ctx.font = font('display', size);
  const percent = `${stats.percent}%`;
  // เว้นที่ให้จำนวนงานข้าง ๆ เสมอ แม้ตอน 100%
  if (isCompact) size *= Math.min(1, (w - 190) / ctx.measureText(percent).width);
  ctx.font = font('display', size);
  ctx.fillText(percent, x - 6, y);
  const textX = x + ctx.measureText(percent).width + 28;
  const room = x + w - textX;
  const count = isCompact ? `${stats.attended.length}/${stats.total} งาน` : `ไป ${stats.attended.length} จาก ${stats.total} งาน`;
  fitText(ctx, count, textX, y - Math.max(size * 0.36, 46), room, 600, isCompact ? 46 : 60);
  if (stats.dayCount) fitText(ctx, `รวม ${stats.dayCount} วัน`, textX, y - 4, room, 400, isCompact ? 36 : 44);
  fitText(ctx, stats.title, x, y + (isCompact ? 66 : 96), w, 'display', isCompact ? 42 : 60);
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
  const plan = planCard(stats, options);
  const isBig = plan.hero === 'big';

  if (!isWide) {
    // สติกเกอร์ตกแต่งส่วนที่แอปอาจบัง
    const belowSafe = (bottom + height) / 2 + 10;
    drawSticker(ctx, 'heart', colors.sky, 170, safe.y / 2, 120, -14);
    drawSticker(ctx, 'star', colors.lime, 540, safe.y / 2 + 6, 105, 10);
    drawSticker(ctx, 'heart', colors.yellow, 900, safe.y / 2, 115, 12);
    drawSticker(ctx, 'star', colors.yellow, 200, belowSafe, 150, -10);
    drawSticker(ctx, 'bow', colors.hot, 540, belowSafe, 180, -6);
    drawSticker(ctx, 'heart', colors.sky, 880, belowSafe, 140, 12);
  }

  // คอลัมน์ข้อความ: แนวนอนแบบรูปใหญ่อยู่ขวาของตัว L แบบอื่นใช้เต็มความกว้าง
  const x = isWide && isBig ? safe.x + letter + 50 : safe.x;
  const w = safe.x + safe.w - x;
  const top = safe.y + 76;
  drawHeading(ctx, options.fanName, x, safe.y + 40, w);

  if (isBig && isWide) {
    drawLetter(ctx, photo, lights, safe.x, (height - letter) / 2, letter);
    drawNumbers(ctx, stats, x, safe.y + 210, w, 170);
    const tile = { y: safe.y + 336, w: (w - 16) / 2, h: 128 };
    drawTops(ctx, stats, { ...tile, x }, { ...tile, x: x + tile.w + 16 });
  } else if (isBig) {
    drawLetter(ctx, photo, lights, x, top, letter);
    const side = { x: x + letter + 32, w: w - letter - 32, h: (letter - 16) / 2 };
    drawTops(ctx, stats, { ...side, y: top }, { ...side, y: top + side.h + 16 });
    drawNumbers(ctx, stats, x, top + letter + 176, w, 200);
  } else {
    // ย่อส่วนหัว: แนวตั้งวางตัวเลขข้างรูป แนวนอนวางใต้รูปในคอลัมน์ซ้าย
    const size = isWide ? COMPACT_LETTER.wide : COMPACT_LETTER.portrait;
    drawLetter(ctx, photo, lights, x, top, size);
    const sideX = isWide ? x : x + size + 40;
    const sideY = isWide ? top + size + 6 : top;
    const sideW = isWide ? COMPACT_SIDE : w - size - 40;
    drawNumbers(ctx, stats, sideX, sideY + 104, sideW, 130, true);
    const tile = { y: sideY + 206, w: (sideW - 14) / 2, h: isWide ? 184 : size - 206 };
    drawTops(ctx, stats, { ...tile, x: sideX }, { ...tile, x: sideX + tile.w + 14 });
  }

  if (plan.calendar) drawCalendar(ctx, stats, plan.calendar);
  if (plan.list) drawMonths(ctx, plan.list);

  ctx.fillStyle = colors.ink;
  fitText(ctx, `ทำโดยแฟนคลับ ไม่ใช่เว็บทางการของ BNK48  ภาพ ${config.member.photoCredit}`, x, bottom - 8, w, 400, 26);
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
