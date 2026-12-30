const parse = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const dayMonth = new Intl.DateTimeFormat('th-TH', { day: 'numeric', month: 'short' });
const weekday = new Intl.DateTimeFormat('th-TH', { weekday: 'short', day: 'numeric', month: 'short' });
const longMonth = new Intl.DateTimeFormat('th-TH', { month: 'long' });

export function formatDate(date: string, endDate?: string) {
  return endDate && endDate > date
    ? dayMonth.formatRange(parse(date), parse(endDate))
    : dayMonth.format(parse(date));
}

export const formatWeekday = (date: string) => weekday.format(parse(date));

/** รวมวันที่ติดกันเป็นช่วง [วันแรก, วันสุดท้าย] */
function toRuns(days: string[]) {
  const runs: [string, string][] = [];
  for (const day of days) {
    const last = runs.at(-1);
    if (last && Date.parse(day) - Date.parse(last[1]) === 86_400_000) last[1] = day;
    else runs.push([day, day]);
  }
  return runs;
}

/** เลขวันสำหรับรายการที่อยู่ใต้ชื่อเดือนอยู่แล้ว เช่น 25–26 ใส่ชื่อเดือนเฉพาะเมื่อคร่อมเดือนอื่น */
export function formatDayNumbers(days: string[], monthIndex: number) {
  const day = (iso: string) => {
    const date = parse(iso);
    return date.getMonth() === monthIndex ? String(date.getDate()) : dayMonth.format(date);
  };
  return toRuns(days).map(([start, end]) => (start === end ? day(start) : `${day(start)}–${day(end)}`)).join(', ');
}

const shortMonth = new Intl.DateTimeFormat('th-TH', { month: 'short' });
export const monthShortName = (monthIndex: number) => shortMonth.format(new Date(2026, monthIndex, 1));
export const monthName = (monthIndex: number) => longMonth.format(new Date(2026, monthIndex, 1));
