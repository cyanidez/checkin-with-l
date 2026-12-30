import { config } from '../config/wrapped.config';
import { attendedDays, eventDays, toggleDay } from '../lib/days';
import { formatDate, formatWeekday } from '../lib/format';
import { typeColor } from '../lib/theme';
import type { Attendance, WrappedEvent } from '../types';
import { checkbox } from './classes';

interface Props {
  event: WrappedEvent;
  onChange: (attended: Attendance) => void;
}

export function EventRow({ event, onChange }: Props) {
  const days = eventDays(event);
  const picked = attendedDays(event);
  const isPartial = picked.length > 0 && picked.length < days.length;
  const color = typeColor(event.type);

  return (
    <li
      className="rounded-2xl bg-white px-4 transition-colors motion-reduce:transition-none"
      style={picked.length ? { backgroundColor: color } : undefined}
    >
      <label className="flex cursor-pointer gap-3.5 py-3.5">
        <input
          className={checkbox} type="checkbox" checked={picked.length === days.length}
          ref={(el) => { if (el) el.indeterminate = isPartial; }}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="min-w-0 wrap-anywhere">
          <b className="block font-semibold">{event.name}</b>
          <small className="block text-[0.9rem] text-ink/75">
            {[formatDate(event.date, event.endDate), event.venue].filter(Boolean).join(', ')}
          </small>
          <small
            className="mt-1.5 inline-block rounded-full px-2.5 text-[0.8rem] leading-6 font-semibold"
            style={{ backgroundColor: picked.length ? '#fff' : color }}
          >{config.eventTypes[event.type] ?? event.type}</small>
        </span>
      </label>
      {days.length > 1 && (
        <div role="group" aria-label={`วันที่ไป ${event.name}`} className="-mt-2 flex flex-wrap gap-x-5 pb-2 pl-9">
          {days.map((day) => (
            <label key={day} className="flex min-h-11 cursor-pointer items-center gap-2">
              <input
                className="size-[18px] flex-none accent-ink" type="checkbox"
                checked={picked.includes(day)} onChange={() => onChange(toggleDay(event, day))}
              />
              {formatWeekday(day)}
            </label>
          ))}
        </div>
      )}
    </li>
  );
}
