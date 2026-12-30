export interface Rect { x: number; y: number; w: number; h: number }

/**
 * ตัว L ที่ประกอบจากแท่งไฟ 1 แท่ง = 1 งาน เรียงตามวันที่
 * ไล่จากยอดเสาลงมา แล้วต่อไปทางขวาตามฐาน (ลำดับเดียวกับการเขียนตัว L)
 * ใช้ร่วมกันทั้ง SVG บนหน้าเว็บและ Canvas ของไฟล์ PNG
 */
export function letterSegments(count: number, width: number, height: number, thickness: number): Rect[] {
  if (count < 1) return [];
  const stem = height - thickness;
  const stemCount = Math.min(count - 1, Math.round((count * stem) / (stem + width)));
  const footCount = count - stemCount;
  const stemStep = stemCount ? stem / stemCount : 0;
  const footStep = width / footCount;
  const gap = Math.min(14, footStep * 0.25, stemStep ? stemStep * 0.25 : Infinity);

  return [
    ...Array.from({ length: stemCount }, (_, i) => ({
      x: 0, y: i * stemStep, w: thickness, h: stemStep - gap,
    })),
    ...Array.from({ length: footCount }, (_, i) => ({
      x: i * footStep, y: stem, w: footStep - (i < footCount - 1 ? gap : 0), h: thickness,
    })),
  ];
}
