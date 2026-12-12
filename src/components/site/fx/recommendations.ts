/**
 * Recommendations carousel: previous/next buttons, arrow keys while focused, and horizontal swipe on touch.
 * Slides travel with the navigation: going forward the old quote leaves to the left and the new one arrives from
 * the right (and the reverse going back); the arriving quote rises in word by word (CSS, .qw spans) and the count
 * rolls. The incoming slide is parked on its entry side without a transition first, so direction changes never
 * make it sweep across.
 */
import { $, $$ } from './util';

export default function recommendations(root: HTMLElement) {
  const wrap = $('#quotes', root), prev = $('#qprev', root), next = $('#qnext', root), count = $('#qcount', root);
  if (!wrap || !prev || !next) return;
  const slides = $$<HTMLElement>('.quote', wrap);
  if (slides.length < 2) return;
  let i = 0;
  const timers = new Map<HTMLElement, number>();

  const show = (n: number, dir: 1 | -1 | 0) => {
    const from = i;
    i = (n + slides.length) % slides.length;
    const inc = slides[i], out = slides[from];
    if (dir && inc !== out) {
      wrap.dataset.dir = dir > 0 ? 'next' : 'prev';
      // Park the incoming slide on its entry side, instantly (it may still be leaving from a previous step).
      window.clearTimeout(timers.get(inc));
      inc.classList.remove('out');
      inc.classList.add('park');
      void inc.offsetWidth;
      inc.classList.remove('park');
      out.classList.add('out');
      window.clearTimeout(timers.get(out));
      timers.set(out, window.setTimeout(() => out.classList.remove('out'), 900));
    }
    slides.forEach((f, j) => {
      const on = j === i;
      f.classList.toggle('on', on);
      if (on) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true');
    });
    if (count) {
      count.textContent = `${i + 1} / ${slides.length}`;
      if (dir) { count.classList.remove('roll'); void count.offsetWidth; count.classList.add('roll'); }
    }
  };
  const back = () => show(i - 1, -1), fwd = () => show(i + 1, 1);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); fwd(); }
  };
  let x0: number | null = null;
  const down = (e: PointerEvent) => { if (e.pointerType !== 'mouse') x0 = e.clientX; };
  const up = (e: PointerEvent) => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 48) (dx < 0 ? fwd : back)();
  };

  show(0, 0);
  prev.addEventListener('click', back);
  next.addEventListener('click', fwd);
  root.addEventListener('keydown', onKey);
  wrap.addEventListener('pointerdown', down, { passive: true });
  wrap.addEventListener('pointerup', up, { passive: true });
  return () => {
    prev.removeEventListener('click', back);
    next.removeEventListener('click', fwd);
    root.removeEventListener('keydown', onKey);
    wrap.removeEventListener('pointerdown', down);
    wrap.removeEventListener('pointerup', up);
    timers.forEach((t) => window.clearTimeout(t));
  };
}
