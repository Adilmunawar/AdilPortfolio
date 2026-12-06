/** Roles carousel: pill dots, counter and arrows over a native scroll-snap track (scrolling itself stays native). */
import { $, $$, reduced } from './util';

export default function roles(root: HTMLElement) {
  const track = $('#roles-track', root) as HTMLElement | null;
  if (!track) return;
  const cards = $$('.role', track) as HTMLElement[];
  const dots = $$('.rdots button', root) as HTMLButtonElement[];
  const [prev, next] = $$('.rarrow', root) as HTMLButtonElement[];
  const num = $('#roles-n', root);
  const total = $('#roles-t', root);

  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const perView = () => Math.max(1, Math.round(track.clientWidth / step()));
  const last = () => Math.max(0, cards.length - perView());
  let current = -1;
  let target = 0;
  let settle = 0;

  const paint = () => {
    const i = Math.min(last(), Math.round(track.scrollLeft / step()));
    const lastPos = last();
    dots.forEach((d, k) => { d.hidden = k > lastPos; });
    if (total) total.textContent = String(lastPos + 1).padStart(2, '0');
    if (i === current) return;
    current = i;
    dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    if (prev) prev.disabled = i <= 0;
    if (next) next.disabled = i >= lastPos;
  };

  const go = (i: number) => {
    target = Math.max(0, Math.min(last(), i));
    track.scrollTo({ left: target * step(), behavior: reduced() ? 'auto' : 'smooth' });
  };

  let raf = 0;
  // While a smooth scroll runs, arrows build on the intended position; once scrolling settles it follows the track again.
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
    clearTimeout(settle);
    settle = window.setTimeout(() => { target = current; }, 140);
  };
  const onResize = () => { current = -1; paint(); };
  const onDot = (e: Event) => go(Number((e.currentTarget as HTMLElement).dataset.i));
  const onArrow = (e: Event) => go(target + Number((e.currentTarget as HTMLElement).dataset.dir));

  track.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  dots.forEach((d) => d.addEventListener('click', onDot));
  [prev, next].forEach((b) => b?.addEventListener('click', onArrow));
  paint();

  return () => {
    track.removeEventListener('scroll', onScroll);
    removeEventListener('resize', onResize);
    dots.forEach((d) => d.removeEventListener('click', onDot));
    [prev, next].forEach((b) => b?.removeEventListener('click', onArrow));
    cancelAnimationFrame(raf);
    clearTimeout(settle);
  };
}
