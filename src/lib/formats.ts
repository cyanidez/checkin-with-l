export interface Box { x: number; y: number; w: number; h: number }

/**
 * safe = พื้นที่ที่ปุ่มและข้อความของแต่ละแอปไม่น่าจะทับ (ค่าประมาณ แอปอาจปรับหน้าจอได้)
 * letter = ขนาดตัว L รวมรูป
 */
export const formats = {
  ig: { label: 'IG Story', width: 1080, height: 1920, letter: 600, safe: { x: 80, y: 240, w: 920, h: 1420 } },
  tiktok: { label: 'TikTok', width: 1080, height: 1920, letter: 560, safe: { x: 60, y: 160, w: 870, h: 1340 } },
  x: { label: 'X', width: 1600, height: 900, letter: 720, safe: { x: 60, y: 50, w: 1480, h: 826 } },
} satisfies Record<string, { label: string; width: number; height: number; letter: number; safe: Box }>;

export type FormatName = keyof typeof formats;
export const isFormat = (value: unknown): value is FormatName => typeof value === 'string' && Object.hasOwn(formats, value);

export interface CardOptions {
  fanName: string;
  format: FormatName;
  calendar: boolean;
  /** ชื่อไฟล์รูปใน src/img/L */
  photo: string;
}
