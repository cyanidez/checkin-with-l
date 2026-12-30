import { stickers, type StickerName } from '../lib/stickers';

export function Sticker({ name, className }: { name: StickerName; className: string }) {
  const { shapes, detail } = stickers[name];
  return (
    <svg viewBox="-8 -8 116 116" aria-hidden="true" className={`pointer-events-none absolute animate-stick motion-reduce:animate-none ${className}`}>
      <g className="fill-white stroke-white" strokeWidth={14} strokeLinejoin="round">
        {shapes.map((d) => <path key={d} d={d} />)}
      </g>
      {shapes.map((d) => <path key={d} d={d} fill="currentColor" />)}
      <path d={detail} className="fill-none stroke-white" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
