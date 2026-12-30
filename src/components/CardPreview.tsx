import { useEffect, useRef } from 'react';
import { drawCard } from '../lib/drawCard';
import { formats, type CardOptions } from '../lib/formats';
import type { Stats } from '../lib/stats';
import type { Lights } from './Story';

interface Props { stats: Stats; lights: Lights; options: CardOptions; className: string }

export function CardPreview({ stats, lights, options, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let current = true;
    drawCard(ref.current!, stats, lights, options, () => current).catch(console.error);
    return () => { current = false; };
  }, [stats, lights, options]);
  return (
    <canvas
      ref={ref} className={className} role="img" width={formats[options.format].width} height={formats[options.format].height}
      aria-label={`การ์ดสรุป ไป ${stats.attended.length} จาก ${stats.total} งาน คิดเป็น ${stats.percent}%`}
    />
  );
}
