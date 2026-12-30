import type { PointerEvent } from 'react';
import { config } from '../config/wrapped.config';
import { findPhoto, photos } from '../lib/photos';

const MAX_TILT = 24;

/** เอียงกรอบตามตำแหน่งเมาส์/นิ้ว */
function tilt(e: PointerEvent<HTMLElement>) {
  const box = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width - 0.5;
  const y = (e.clientY - box.top) / box.height - 0.5;
  e.currentTarget.style.setProperty('--ry', `${x * MAX_TILT * 2}deg`);
  e.currentTarget.style.setProperty('--rx', `${-y * MAX_TILT * 2}deg`);
}

function resetTilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty('--ry');
  e.currentTarget.style.removeProperty('--rx');
}

interface Props { value: string; onChange: (id: string) => void }

export function PhotoPicker({ value, onChange }: Props) {
  const selected = findPhoto(value);
  return (
    <fieldset className="gold-surface @container min-w-0 rounded-3xl p-5">
      <legend className="sr-only">รูปโปรไฟล์</legend>
      <div className="grid items-center gap-6 @md:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
        <div className="grid justify-items-center gap-5 pt-3 text-center">
          <div className="frame-stage" onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt}>
            <div className="frame-tilt">
              {/* key ทำให้กรอบหมุนเข้ามาใหม่ทุกครั้งที่เปลี่ยนรูป */}
              <div key={selected.id} className="frame-turn">
                {[1, 2, 3, 4, 5, 6].map((n) => <i key={n} className="frame-side" style={{ transform: `translateZ(${n * -3}px)` }} />)}
                <div className="gold-frame">
                  <img src={selected.medium} alt={`${config.member.stageName} ${selected.name}`} width={640} height={640} draggable={false} />
                </div>
              </div>
            </div>
          </div>
          <p>
            <span className="block text-sm">รูปโปรไฟล์</span>
            <strong className="font-display text-xl font-semibold wrap-anywhere">{selected.name}</strong>
          </p>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-x-3 gap-y-4">
          {photos.map((photo) => (
            <label key={photo.id} className="group grid cursor-pointer content-start gap-2 text-center text-xs leading-snug font-semibold">
              <input
                type="radio" name="photo" className="peer sr-only" checked={photo.id === selected.id}
                onChange={() => onChange(photo.id)}
              />
              <span className="photo-thumb rounded-lg peer-focus-visible:outline-3 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink">
                <img src={photo.thumb} alt="" width={240} height={240} loading="lazy" draggable={false} />
              </span>
              <span className="wrap-anywhere rounded-md px-1 py-0.5 peer-checked:bg-ink peer-checked:text-[#ffe9a3]">{photo.name}</span>
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
