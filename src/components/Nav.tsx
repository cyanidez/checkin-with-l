import { viewLinks, type View } from '../lib/useView';

const labels: Record<View, string> = { wrapped: 'Wrapped', cards: 'การ์ดของแอล' };

export function Nav({ view }: { view: View }) {
  return (
    <nav aria-label="เมนูหลัก" className="flex justify-center px-4 pt-3">
      <ul className="flex gap-1 rounded-full bg-ink p-1">
        {(Object.keys(labels) as View[]).map((name) => (
          <li key={name}>
            <a
              href={viewLinks[name]} aria-current={view === name ? 'page' : undefined}
              className="flex min-h-11 items-center rounded-full px-5 font-semibold text-white aria-[current=page]:bg-pink aria-[current=page]:text-ink"
            >{labels[name]}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
