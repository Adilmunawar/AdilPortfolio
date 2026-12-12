/**
 * Case-study and note cards (#cases, #notes): on fine pointers the card tilts a few degrees toward the pointer and
 * the live cover drifts the other way inside its frame, so the frame reads as a window with depth. Springs run in
 * one rAF loop only while a card is hovered or settling; everything is transform-only and cleared on leave.
 * Without this module the CSS hover (lift, shadow, sheen sweep) in motion-home-b.css still applies.
 */
import { $, $$, fine } from './util';

type Card = {
  el: HTMLElement; slot: HTMLElement | null; deg: number;
  x: number; y: number; tx: number; ty: number; lift: number; tl: number; on: boolean;
  r: DOMRect | null;
};

export default function init(root: HTMLElement) {
  if (!fine()) return;
  const cards: Card[] = $$<HTMLElement>('.case, .ncard', root).map((el) => ({
    el, slot: null, deg: el.classList.contains('wide') ? 1.6 : 3.2,
    x: 0, y: 0, tx: 0, ty: 0, lift: 0, tl: 0, on: false, r: null,
  }));
  if (!cards.length) return;
  let raf = 0;

  const paint = (c: Card) => {
    const rx = -c.y * c.deg * 0.8, ry = c.x * c.deg;
    c.el.style.transform = `perspective(1100px) translate3d(0,${(-6 * c.lift).toFixed(2)}px,0) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    // The slot is LazyCover's span; it mounts late, so look it up when needed.
    c.slot ??= $('.cvslot', c.el);
    if (c.slot) c.slot.style.transform = `translate3d(${(-c.x * 9).toFixed(2)}px,${(-c.y * 6).toFixed(2)}px,0) scale(${(1 + 0.04 * c.lift).toFixed(4)})`;
  };

  const frame = () => {
    raf = 0;
    let busy = false;
    for (const c of cards) {
      if (!c.on && !c.lift && !c.x && !c.y) continue;
      const k = c.on ? 0.14 : 0.1;
      c.x += (c.tx - c.x) * k; c.y += (c.ty - c.y) * k; c.lift += (c.tl - c.lift) * k;
      const settled = Math.abs(c.tx - c.x) < 0.002 && Math.abs(c.ty - c.y) < 0.002 && Math.abs(c.tl - c.lift) < 0.002;
      if (settled && !c.on) {
        c.x = c.y = c.lift = 0;
        c.el.style.transform = '';
        if (c.slot) c.slot.style.transform = '';
        c.el.classList.remove('tl');
        continue;
      }
      paint(c);
      if (!settled) busy = true;
    }
    if (busy) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const find = (e: Event) => {
    const el = (e.target as Element).closest<HTMLElement>('.case, .ncard');
    return el ? cards.find((c) => c.el === el) : undefined;
  };
  const over = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const c = find(e);
    if (!c || c.on) return;
    // Entrance keyframes own the transform until they end; tilt starts after.
    if (c.el.getAnimations().some((a) => (a as CSSAnimation).animationName === 'hb-card' && a.playState === 'running')) return;
    c.on = true; c.tl = 1; c.r = c.el.getBoundingClientRect();
    c.el.classList.add('tl');
    kick();
  };
  const move = (e: PointerEvent) => {
    const c = find(e);
    if (!c || !c.on || !c.r) return;
    c.tx = Math.max(-1, Math.min(1, ((e.clientX - c.r.left) / c.r.width) * 2 - 1));
    c.ty = Math.max(-1, Math.min(1, ((e.clientY - c.r.top) / c.r.height) * 2 - 1));
    kick();
  };
  const out = (e: PointerEvent) => {
    const c = find(e);
    if (!c || !c.on) return;
    const to = e.relatedTarget as Node | null;
    if (to && c.el.contains(to)) return;
    c.on = false; c.tx = c.ty = c.tl = 0; c.r = null;
    kick();
  };
  // The cached rect goes stale when the page scrolls under a resting pointer.
  const stale = () => { for (const c of cards) if (c.on) c.r = c.el.getBoundingClientRect(); };

  root.addEventListener('pointerover', over, { passive: true });
  root.addEventListener('pointermove', move, { passive: true });
  root.addEventListener('pointerout', out, { passive: true });
  addEventListener('scroll', stale, { passive: true });
  return () => {
    root.removeEventListener('pointerover', over);
    root.removeEventListener('pointermove', move);
    root.removeEventListener('pointerout', out);
    removeEventListener('scroll', stale);
    if (raf) cancelAnimationFrame(raf);
    for (const c of cards) { c.el.style.transform = ''; if (c.slot) c.slot.style.transform = ''; c.el.classList.remove('tl'); }
  };
}
