import { config } from '../config/wrapped.config';

/** สีที่ Canvas ใช้ ต้องตรงกับ --color-* ใน @theme ของ styles.css */
export const colors = {
  pink: '#ff8fc3',
  unlit: '#ea69a5',
  hot: '#e0057d',
  yellow: '#ffe14d',
  sky: '#8fd3ff',
  lime: '#c4f25c',
  ink: '#141414',
};

const typePalette = [colors.yellow, colors.sky, colors.lime, '#ffb066', '#cdb4ff'];

/** สีประจำประเภทงาน วนตามลำดับใน config.eventTypes */
export function typeColor(type: string) {
  const index = Object.keys(config.eventTypes).indexOf(type);
  return typePalette[Math.max(0, index) % typePalette.length];
}

export const bodyFont = '"Bai Jamjuree", sans-serif';
export const displayFont = 'Mitr, "Bai Jamjuree", sans-serif';
