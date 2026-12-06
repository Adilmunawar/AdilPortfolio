/** Recommendations carousel: previous/next buttons, arrow keys while focused, and horizontal swipe on touch. */
import { $, $$ } from './util';

export default function recommendations(root: HTMLElement) {
  const wrap = $('#quotes', root), prev = $('#qprev', root), next = $('#qnext', root), count = $('#qcount', root);
  if (!wrap || !prev || !next) return;
  const slides = $$<HTMLElement>('.quote', wrap);
  if (slides.length < 2) return;
  let i = 0;

  const show = (n: number) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((f, j) => {
      const on = j === i;
      f.classList.toggle('on', on);
      if (on) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true');
    });
    if (count) count.textContent = `${i + 1} / ${slides.length}`;
  };
  const back = () => show(i - 1), fwd = () => show(i + 1);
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

  show(0);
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
  };
}
