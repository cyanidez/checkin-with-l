/** เปิด/ปิดเมนูและหน้า "การ์ดของแอล" จำนวนการ์ดที่เคยใส่ไว้ไม่หายตอนปิด */
export const showCardsPage: boolean = false;

/**
 * ประเภทการ์ดในหน้า "การ์ดของแอล" แสดงตามลำดับในรายการนี้
 *
 * - id    ห้ามเปลี่ยน (ใช้จำจำนวนการ์ด และผูกกับดีไซน์ .card-<id> ใน styles.css)
 * - name  ชื่อเต็ม
 * - label ชื่อสั้นบนตัวการ์ด
 */
export const cardTypes = [
  { id: 'center', name: 'การ์ดเซ็นเตอร์', label: 'CENTER' },
  { id: 'ur', name: 'การ์ด UR', label: 'UR' },
  { id: 'ssr', name: 'การ์ด SSR', label: 'SSR' },
  { id: 'normal', name: 'การ์ดธรรมดา', label: 'ธรรมดา' },
] as const;
