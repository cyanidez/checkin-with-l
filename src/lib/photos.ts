import { photoList } from '../config/photos.config';
import { config } from '../config/wrapped.config';

/** ไฟล์รูปทั้งหมดใน src/img/L รูปย่อสร้างให้ตอน build ส่วนชื่อและลำดับมาจาก photos.config.ts */
const full = import.meta.glob<string>('../img/L/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const medium = import.meta.glob<string>('../img/L/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default', query: '?w=640&format=webp' });
const thumb = import.meta.glob<string>('../img/L/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default', query: '?w=240&format=webp' });

export interface Photo { id: string; name: string; full: string; medium: string; thumb: string }

// macOS กับ Linux อาจเก็บชื่อไฟล์ภาษาไทยคนละรูปแบบ จึง normalize ให้ id ตรงกันเสมอ
const toId = (path: string) => path.split('/').pop()!.replace(/\.\w+$/, '').normalize('NFC');

const paths = new Map(Object.keys(full).map((path) => [toId(path), path]));

export const photos: Photo[] = photoList.flatMap(({ file, name }) => {
  const id = file.normalize('NFC');
  const path = paths.get(id);
  // พิมพ์ชื่อไฟล์ผิดให้ข้ามรูปนั้นไป ไม่ให้เว็บพังทั้งหน้า
  if (!path) {
    console.warn(`photos.config.ts: ไม่พบรูป "${file}" ใน src/img/L`);
    return [];
  }
  return [{ id, name, full: full[path], medium: medium[path], thumb: thumb[path] }];
});

/** ถ้ารูปที่เคยเลือกถูกเอาออกแล้ว ใช้รูปเริ่มต้นจาก config แทน */
export const findPhoto = (id?: string) =>
  photos.find((p) => p.id === id) ?? photos.find((p) => p.id === config.member.photo) ?? photos[0];
