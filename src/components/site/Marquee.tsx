import type { CSSProperties, ReactNode } from 'react';

/**
 * Drifting row, pure CSS (`.mq-*` in site.css). The track holds two identical copies and slides by exactly one,
 * so the loop is seamless; short lists repeat inside each copy until it is wider than the screen. Only the first
 * round of the first copy is exposed to assistive tech. Pauses on hover and off screen in CSS; where
 * fx/marquee.ts runs (#toolkit, #proof) it takes over the same animation: speed follows scroll velocity and
 * direction, and hover glides the row to a stop. Rows with data-dir slide in from that side (motion-home-b.css).
 */
export default function Marquee({
  items, dir = 'left', min = 12, perItem = 4.4, itemClass, viewClass,
}: {
  items: { key: string; node: ReactNode }[];
  dir?: 'left' | 'right';
  min?: number;
  perItem?: number;
  itemClass: string;
  viewClass?: string;
}) {
  const reps = Math.max(1, Math.ceil(min / Math.max(1, items.length)));
  const total = items.length * reps;
  const seq = (copy: number) => (
    <ul className="mq-seq" aria-hidden={copy > 0 || undefined}>
      {Array.from({ length: reps }, (_, r) => items.map((it) => (
        <li key={`${r}-${it.key}`} className={itemClass} aria-hidden={(copy === 0 && r > 0) || undefined}>{it.node}</li>
      )))}
    </ul>
  );
  const style = { '--mq-dur': `${Math.round(total * perItem)}s` } as CSSProperties;
  return (
    <div className={viewClass ? `mq-view ${viewClass}` : 'mq-view'}>
      <div className={dir === 'right' ? 'mq-track rev' : 'mq-track'} style={style}>
        {seq(0)}
        {seq(1)}
      </div>
    </div>
  );
}
