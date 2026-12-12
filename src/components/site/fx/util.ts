/** Small DOM helpers shared by the section behaviour modules (src/components/site/fx/*). Client-only. */
export const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector(s) as T | null;
export const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll(s)) as T[];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
/**
 * Ambient motion runs for every visitor (owner decision, Dec 2026): Windows ships with "Animation effects" off,
 * which browsers report as prefers-reduced-motion and which froze the whole site. Motion stays gentle, runs only
 * on screen and pauses on hover, so this always returns false. Kept as one switch in case that decision changes.
 */
export const reduced = () => false;
export const fine = () => typeof window !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Calls cb(true/false) as el enters or leaves the viewport. Returns a disposer. */
export function onVisible(el: Element, cb: (visible: boolean) => void, threshold = 0) {
  if (!('IntersectionObserver' in window)) { cb(true); return () => {}; }
  const io = new IntersectionObserver((es) => cb(es[0].isIntersecting), { threshold });
  io.observe(el);
  return () => io.disconnect();
}

/** A setInterval that only ticks while el is on screen and the tab is visible. */
export function visibleInterval(el: Element, ms: number, tick: () => void) {
  let vis = false;
  const off = onVisible(el, (v) => { vis = v; }, 0.3);
  const id = window.setInterval(() => { if (vis && !document.hidden) tick(); }, ms);
  return () => { off(); window.clearInterval(id); };
}

/** One shared scroll listener; handlers run in a single rAF per frame. */
const handlers = new Set<() => void>();
let ticking = false;
export function onScrollFrame(fn: () => void) {
  handlers.add(fn);
  if (handlers.size === 1) {
    const run = () => { ticking = false; handlers.forEach((h) => h()); };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    addEventListener('resize', () => requestAnimationFrame(run), { passive: true });
  }
  requestAnimationFrame(fn);
  return () => handlers.delete(fn);
}

export type FxModule = { default: (root: HTMLElement) => void | (() => void) };
