/**
 * รูปโปรไฟล์ที่ให้เลือกบนเว็บ แสดงตามลำดับในรายการนี้
 *
 * - file ชื่อไฟล์ใน src/img/L ไม่ต้องใส่นามสกุล (ใช้จำว่าเลือกรูปไหนไว้ จึงไม่ควรเปลี่ยนภายหลัง)
 * - name ชื่อที่แสดงใต้รูป เปลี่ยนได้ตลอด
 *
 * รูปที่ไม่อยู่ในรายการนี้จะไม่แสดง ส่วนรูปเริ่มต้นตั้งที่ member.photo ใน wrapped.config.ts
 */
export const photoList: { file: string; name: string }[] = [
  { file: 'debut', name: 'Debut' },
  { file: 'shoujotachi_yo', name: 'Shoujotachi Yo' },
  { file: 'iiwake_maybe', name: 'iiwake maybe' },
  { file: 'สัญญานะ', name: 'สัญญานะ' },
  { file: 'gingham_check', name: 'Gingham Check' },
  { file: 'kibouteki_refrain', name: 'kibouteki Refrain' },
  { file: 'kissme', name: 'Kiss Me' },
  { file: 'borderless', name: 'BORDERLESS' },
  { file: 'sukinanda', name: '#Sukinanda' },
  { file: 'green_flash', name: 'Green Flash' },
  { file: 'colorcon_wink', name: 'Colorcon Wink' },
  { file: 'masaka_no_confession', name: 'Masaka no Confession' },
  { file: 'ponytail', name: 'Ponytail to Shushu' },
  { file: 'kimi_to', name: 'Kimi to Doko ka e Ikitai' }
];
