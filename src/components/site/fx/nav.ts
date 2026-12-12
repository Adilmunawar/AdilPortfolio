/**
 * Top bar motion, on top of core.ts (which owns .solid and the mobile sheet):
 * - Active-section indicator: one bar under the links, moved by transform to the link of the section crossing the
 *   reading line. Link boxes are measured on init, resize and fonts.ready only, never per scroll frame.
 * - Hide on scroll down, show on scroll up. The direction must hold for a few pixels before the bar moves
 *   (hysteresis), so trackpad noise and iOS bounce never make it flicker. It never hides near the top, while the
 *   mobile sheet is open, or while focus is inside the bar; a pointer near the top edge brings it back.
 */
import { $, $$, clamp, fine, onScrollFrame } from './util';

const HIDE_AFTER = 28;
const SHOW_AFTER = 10;

export default function nav(root: HTMLElement) {
  const offs: (() => void)[] = [];
  const sheet = $('#sheet');

  /* ---------- hide on scroll down, show on scroll up ---------- */
  let lastY = Math.max(0, scrollY), acc = 0, hidden = false;
  // Keyboard focus inside the bar keeps it shown; a mouse click on a link (plain :focus) does not.
  const isKb = (el: Element | null) => { try { return !!el?.matches(':focus-visible'); } catch { return false; } };
  const kbFocus = () => root.contains(document.activeElement) && isKb(document.activeElement);
  const setHidden = (h: boolean) => {
    if (h === hidden) return;
    hidden = h;
    root.classList.toggle('nav-hide', h);
  };
  offs.push(onScrollFrame(() => {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const y = clamp(scrollY, 0, max);
    const dy = y - lastY;
    lastY = y;
    if (y < innerHeight * 0.6 || sheet?.classList.contains('open') || kbFocus()) { acc = 0; setHidden(false); return; }
    if (!dy) return;
    acc = Math.sign(dy) === Math.sign(acc) ? acc + dy : dy;
    if (acc > HIDE_AFTER) setHidden(true);
    else if (acc < -SHOW_AFTER) setHidden(false);
  }));
  const onFocusIn = (e: FocusEvent) => { if (isKb(e.target as Element)) { acc = 0; setHidden(false); } };
  root.addEventListener('focusin', onFocusIn);
  offs.push(() => root.removeEventListener('focusin', onFocusIn));
  if (fine()) {
    const onMove = (e: PointerEvent) => { if (hidden && e.clientY < 56) { acc = 0; setHidden(false); } };
    addEventListener('pointermove', onMove, { passive: true });
    offs.push(() => removeEventListener('pointermove', onMove));
  }

  /* ---------- active-section indicator ---------- */
  const navEl = $('nav', root), ind = $('.nav-ind', root);
  const links = $$<HTMLAnchorElement>('nav a[href^="#"]', root);
  if (navEl && ind && links.length && 'IntersectionObserver' in window) {
    const boxes = new Map<string, { x: number; w: number }>();
    const measure = () => {
      boxes.clear();
      links.forEach((a) => { if (a.offsetWidth) boxes.set(a.hash, { x: a.offsetLeft, w: a.offsetWidth }); });
    };
    let active = '', shown = false;
    const place = () => {
      const b = active ? boxes.get(active) : undefined;
      links.forEach((a) => (a.hash === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      if (!b) { ind.classList.remove('on'); shown = false; return; }
      const t = `translate3d(${b.x.toFixed(1)}px,0,0) scaleX(${b.w.toFixed(1)})`;
      if (!shown) {
        // First appearance: jump into place, then fade in, instead of sliding from the far left.
        ind.style.transition = 'none';
        ind.style.transform = t;
        void ind.offsetWidth;
        ind.style.transition = '';
        ind.classList.add('on');
        shown = true;
      } else ind.style.transform = t;
    };

    const ids = links.map((a) => a.hash.slice(1));
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const inBand = new Set<string>();
    // A thin band just above the middle of the viewport: the section crossing it is the one being read.
    const io = new IntersectionObserver((es) => {
      for (const e of es) (e.isIntersecting ? inBand.add(`#${e.target.id}`) : inBand.delete(`#${e.target.id}`));
      const next = links.map((a) => a.hash).find((h) => inBand.has(h)) ?? '';
      if (next !== active) { active = next; place(); }
    }, { rootMargin: '-42% 0px -57% 0px', threshold: 0 });
    sections.forEach((s) => io.observe(s));

    let raf = 0;
    const remeasure = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { measure(); shown = false; place(); }); };
    measure();
    addEventListener('resize', remeasure, { passive: true });
    document.fonts?.ready.then(remeasure);
    offs.push(() => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', remeasure); });
  }

  return () => { offs.forEach((f) => f()); root.classList.remove('nav-hide'); };
}
