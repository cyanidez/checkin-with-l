import type { PointerEvent } from 'react';

/** เอียงของข้างในตามตำแหน่งเมาส์/นิ้ว ผ่านตัวแปร CSS --rx และ --ry */
export function tiltHandlers(maxDegrees: number) {
  const reset = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('--ry');
    e.currentTarget.style.removeProperty('--rx');
  };
  return {
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const box = e.currentTarget.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      e.currentTarget.style.setProperty('--ry', `${x * maxDegrees * 2}deg`);
      e.currentTarget.style.setProperty('--rx', `${-y * maxDegrees * 2}deg`);
    },
    onPointerLeave: reset,
    onPointerCancel: reset,
  };
}
