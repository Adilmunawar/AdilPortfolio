/**
 * Roles carousel: pill dots, counter and arrows over a native scroll-snap track (touch and wheel scrolling stay
 * native). Arrows, dots and autoplay glide the track with an eased tween (snap is suspended for the glide and
 * restored on the exact snap point), and any touch, wheel or key cancels the glide at once.
 * Autoplays while on screen, looping back to the start; the active pill fills as the timer. Hover, focus or any
 * use of the carousel holds it for a while before it moves on again. A rail under the track follows the scroll
 * position continuously; cards in view get .on (depth fallback where CSS scroll timelines are unsupported).
 */
import { $, $$, onVisible } from './util';

/** Keep in sync with the 4.6s rd-fill pill animation in src/app/site.css. */
const AUTO_MS = 4600;
const HOLD_MS = 9000;

/** cubic-bezier(.45,.05,.15,1): a soft start and a long settle, so a glide reads as momentum, not a jump. */
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1, b = (p1: number, p2: number) => 3 * p2 - 6 * p1, c = (p1: number) => 3 * p1;
  const at = (t: number, p1: number, p2: number) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);
  return (x: number) => {
    let t = x;
    for (let k = 0; k < 6; k++) { const s = slope(t, x1, x2); if (!s) break; t -= (at(t, x1, x2) - x) / s; }
    return at(Math.min(1, Math.max(0, t)), y1, y2);
  };
}
const glideEase = bezier(0.45, 0.05, 0.15, 1);

export default function roles(root: HTMLElement) {
  const track = $('#roles-track', root) as HTMLElement | null;
  if (!track) return;
  const cards = $$('.role', track) as HTMLElement[];
  const dots = $$('.rdots button', root) as HTMLButtonElement[];
  const [prev, next] = $$('.rarrow', root) as HTMLButtonElement[];
  const num = $('#roles-n', root);
  const total = $('#roles-t', root);
  const thumb = $('#roles-thumb', root);

  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const perView = () => Math.max(1, Math.round(track.clientWidth / step()));
  const last = () => Math.max(0, cards.length - perView());
  let current = -1;
  let target = 0;
  let settle = 0;

  let thumbFrac = 0;
  const paint = () => {
    const i = Math.min(last(), Math.round(track.scrollLeft / step()));
    const lastPos = last();
    dots.forEach((d, k) => { d.hidden = k > lastPos; });
    if (total) total.textContent = String(lastPos + 1).padStart(2, '0');
    if (thumb) {
      // Thumb width is the share of cards in view; it slides by its own width (percent), so no rail measuring.
      const f = Math.min(1, perView() / Math.max(1, cards.length));
      if (f !== thumbFrac) { thumbFrac = f; thumb.style.width = `${(f * 100).toFixed(3)}%`; }
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;
      thumb.style.transform = `translate3d(${f < 1 ? ((p * (1 - f)) / f * 100).toFixed(2) : 0}%,0,0)`;
    }
    if (i === current) return;
    current = i;
    const pv = perView();
    cards.forEach((c, k) => c.classList.toggle('on', k >= i && k < i + pv));
    dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    if (num) num.textContent = String(i + 1).padStart(2, '0');
    if (prev) prev.disabled = i <= 0;
    if (next) next.disabled = i >= lastPos;
  };

  let tw = 0;
  const stopGlide = () => { if (tw) { cancelAnimationFrame(tw); tw = 0; track.style.scrollSnapType = ''; } };
  const glide = (to: number) => {
    stopGlide();
    const from = track.scrollLeft, dist = to - from;
    if (Math.abs(dist) < 1) return;
    const dur = Math.min(1100, 560 + Math.abs(dist) * 0.32), t0 = performance.now();
    track.style.scrollSnapType = 'none';
    const frame = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      track.scrollLeft = from + dist * glideEase(p);
      if (p < 1) tw = requestAnimationFrame(frame);
      else { tw = 0; track.style.scrollSnapType = ''; }
    };
    tw = requestAnimationFrame(frame);
  };
  const go = (i: number) => {
    target = Math.max(0, Math.min(last(), i));
    glide(Math.min(target * step(), track.scrollWidth - track.clientWidth));
  };

  let raf = 0;
  // While a smooth scroll runs, arrows build on the intended position; once scrolling settles it follows the track again.
  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); });
    clearTimeout(settle);
    settle = window.setTimeout(() => { target = current; }, 140);
  };
  const onResize = () => { current = -1; paint(); };
  const wrap = track.parentElement as HTMLElement;
  wrap.classList.add('rx'); // the .on depth fallback in CSS applies only once this module runs
  let vis = false, hover = false, holdUntil = 0, armedAt = 0;
  const hold = () => { holdUntil = Date.now() + HOLD_MS; wrap.classList.remove('auto'); };
  const canRun = () => vis && !hover && !document.hidden && Date.now() >= holdUntil && !wrap.querySelector(':focus-visible');
  // One clock for both the move and the pill fill: the fill (CSS, AUTO_MS long) starts when the class is added.
  const arm = () => { wrap.classList.remove('auto'); void wrap.offsetWidth; wrap.classList.add('auto'); armedAt = Date.now(); };
  const restartTimer = () => (canRun() ? arm() : wrap.classList.remove('auto'));
  const tick = () => {
    if (!canRun()) { wrap.classList.remove('auto'); return; }
    if (!wrap.classList.contains('auto')) { arm(); return; }
    if (Date.now() - armedAt >= AUTO_MS) { go(target >= last() ? 0 : target + 1); arm(); }
  };
  const timer = window.setInterval(tick, 250);
  const offVis = onVisible(root, (v) => { vis = v; restartTimer(); });
  const onEnter = () => { hover = true; wrap.classList.remove('auto'); };
  const onLeave = () => { hover = false; restartTimer(); };
  const onUse = () => { stopGlide(); hold(); };
  const onWheel = (e: WheelEvent) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { stopGlide(); hold(); } };
  wrap.addEventListener('pointerenter', onEnter);
  wrap.addEventListener('pointerleave', onLeave);
  track.addEventListener('pointerdown', onUse, { passive: true });
  track.addEventListener('touchstart', onUse, { passive: true });
  track.addEventListener('wheel', onWheel, { passive: true });
  track.addEventListener('keydown', onUse);

  const onDot = (e: Event) => { hold(); go(Number((e.currentTarget as HTMLElement).dataset.i)); };
  const onArrow = (e: Event) => { hold(); go(target + Number((e.currentTarget as HTMLElement).dataset.dir)); };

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
    stopGlide();
    clearTimeout(settle);
    window.clearInterval(timer);
    offVis();
    wrap.removeEventListener('pointerenter', onEnter);
    wrap.removeEventListener('pointerleave', onLeave);
    track.removeEventListener('pointerdown', onUse);
    track.removeEventListener('touchstart', onUse);
    track.removeEventListener('wheel', onWheel);
    track.removeEventListener('keydown', onUse);
  };
}
