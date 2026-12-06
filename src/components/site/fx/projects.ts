/** Projects index: kind filters (All, Models, Products, Open source). Rows are server HTML; this only toggles .hide. */
import { $, $$ } from './util';

export default function projects(root: HTMLElement) {
  const bar = $('#pfilters', root), count = $('#pcount', root);
  if (!bar) return;
  const rows = $$<HTMLElement>('.prow', root);
  const buttons = $$<HTMLButtonElement>('.filter', bar);
  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.filter');
    if (!b) return;
    const f = b.dataset.f ?? 'all';
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    let shown = 0;
    rows.forEach((r) => { const hide = f !== 'all' && r.dataset.t !== f; r.classList.toggle('hide', hide); if (!hide) shown++; });
    if (count) count.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}`;
  };
  bar.addEventListener('click', onClick);
  return () => bar.removeEventListener('click', onClick);
}
