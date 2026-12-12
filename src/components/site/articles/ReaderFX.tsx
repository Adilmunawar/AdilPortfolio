'use client';
/**
 * The reader's only script (case studies, notes, project pages). Renders nothing; wires the server HTML:
 *
 * - Scroll reveals: one IntersectionObserver adds `.in` once per block. Hidden pre-states exist only under `.rm-on`,
 *   which this script adds after marking everything already on screen (or above it) as shown, so content is fully
 *   visible without JS, if this chunk fails, and on a restored or #hash scroll position. Revealing a block also shows
 *   every earlier block, so a fast jump never leaves gaps above the viewport.
 * - Articles only: header progress bar, "On this page" active item with a gliding indicator, percent read, the header
 *   back-to-top swap, and eased in-page anchor scrolling with the sticky-header offset (CSS scroll-margin-top).
 *
 * Layout is read once and on resize (a ResizeObserver catches covers, figures and mermaid growing after load);
 * the rAF-throttled passive scroll handler only reads scrollY and writes transforms, classes and one text node.
 */
import { useEffect } from 'react';

type Scope = 'article' | 'project';

const ROOT: Record<Scope, string> = { article: '.rd-page', project: '.pj' };
const BLOCKS: Record<Scope, string> = {
  article: '.rd-brief > div, .rd-body > *, .rd-end',
  project: '.pj-desc, .pj-facts, .pj-more, .pj-next',
};
const STAGGER = 70; // ms between blocks revealed together
const noop = () => {};

function reveals(root: HTMLElement, selector: string): () => void {
  const els = Array.from(root.querySelectorAll<HTMLElement>(selector));
  if (!els.length || !('IntersectionObserver' in window)) return noop;
  const index = new Map(els.map((el, i) => [el, i] as const));
  const shown = new Set<HTMLElement>();
  const vh = window.innerHeight;

  const show = (el: HTMLElement, delay: number) => {
    if (shown.has(el)) return;
    shown.add(el);
    if (delay) el.style.setProperty('--rd-d', `${delay}ms`);
    el.classList.add('in');
  };

  // Everything already painted on screen (or scrolled past) stays as it is; only blocks fully below the fold get
  // armed, so hydration never makes a visible block blink out.
  for (const el of els) if (el.getBoundingClientRect().top < vh) show(el, 0);
  root.classList.add('rm-on');

  const io = new IntersectionObserver(
    (entries) => {
      let last = -1;
      const hits = new Set<HTMLElement>();
      for (const e of entries) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        const el = e.target as HTMLElement;
        hits.add(el);
        last = Math.max(last, index.get(el) ?? -1);
      }
      if (last < 0) return;
      let k = 0;
      for (let i = 0; i <= last; i++) {
        const el = els[i];
        if (shown.has(el)) continue;
        show(el, hits.has(el) ? Math.min(k++, 4) * STAGGER : 0);
        io.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -9% 0px', threshold: 0 }
  );
  els.forEach((el) => { if (!shown.has(el)) io.observe(el); });

  const showAll = () => els.forEach((el) => show(el, 0));
  window.addEventListener('beforeprint', showAll);
  return () => {
    io.disconnect();
    window.removeEventListener('beforeprint', showAll);
    root.classList.remove('rm-on');
  };
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Eased window scroll that yields to the reader: wheel, touch or a key cancels it. */
function glide(to: number, done: () => void): () => void {
  const html = document.documentElement;
  const from = window.scrollY;
  const dist = to - from;
  if (Math.abs(dist) < 2) { done(); return noop; }
  const dur = Math.min(1100, Math.max(420, 300 + Math.abs(dist) * 0.16));
  const prev = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto'; // the global `scroll-behavior:smooth` would smooth every step
  let raf = 0;
  const t0 = performance.now();
  const stop = () => {
    cancelAnimationFrame(raf);
    html.style.scrollBehavior = prev;
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
  };
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / dur);
    window.scrollTo(0, from + dist * easeInOutCubic(p));
    if (p < 1) raf = requestAnimationFrame(step);
    else { stop(); done(); }
  };
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }));
  raf = requestAnimationFrame(step);
  return stop;
}

function reading(root: HTMLElement): () => void {
  const article = root.querySelector<HTMLElement>('.rd-article');
  const top = root.querySelector<HTMLElement>('.rd-top');
  const bar = root.querySelector<HTMLElement>('.rd-progress');
  const toTop = root.querySelector<HTMLElement>('.rd-totop');
  const home = root.querySelector<HTMLElement>('.rd-home');
  const toc = root.querySelector<HTMLElement>('.rd-toc');
  const tocScroll = toc?.querySelector<HTMLElement>('.rd-toc-in') ?? null;
  const ind = toc?.querySelector<HTMLElement>('.rd-toc-ind') ?? null;
  const pct = toc?.querySelector<HTMLElement>('.rd-toc-pct') ?? null;
  const links = toc ? Array.from(toc.querySelectorAll<HTMLAnchorElement>('a[data-id]')) : [];
  const items = links
    .map((a) => ({ a, h: document.getElementById(a.dataset.id ?? '') }))
    .filter((x): x is { a: HTMLAnchorElement; h: HTMLElement } => !!x.h);

  // Cached layout, refreshed by measure(); frame handles and last written values.
  let start = 0, span = 1, vh = window.innerHeight, upAt = 480;
  let raf = 0, mraf = 0;
  let lastActive = -1, lastPct = -1, lastUp: boolean | null = null, stale = true;
  let heads: number[] = [];
  let rows: { y: number; h: number }[] = [];
  const measure = () => {
    vh = window.innerHeight;
    const sy = window.scrollY;
    if (article) {
      const r = article.getBoundingClientRect();
      start = r.top + sy;
      const end = Math.min(start + r.height - vh, document.documentElement.scrollHeight - vh);
      span = Math.max(1, end - start);
    }
    const cover = root.querySelector<HTMLElement>('.rd-cover');
    upAt = cover ? cover.getBoundingClientRect().bottom + sy - 60 : vh;
    heads = items.map(({ h }) => h.getBoundingClientRect().top + sy);
    rows = items.map(({ a }) => ({ y: a.offsetTop, h: a.offsetHeight }));
    stale = true; // re-place the indicator with fresh offsets on the next frame
  };

  const update = () => {
    raf = 0;
    const sy = window.scrollY;
    const p = Math.min(1, Math.max(0, (sy - start) / span));
    if (bar) bar.style.transform = `scaleX(${p})`;

    const up = sy > upAt;
    if (up !== lastUp) {
      lastUp = up;
      top?.classList.toggle('up', up);
      if (toTop) { toTop.setAttribute('aria-hidden', String(!up)); toTop.tabIndex = up ? 0 : -1; }
      if (home) { home.setAttribute('aria-hidden', String(up)); home.tabIndex = up ? -1 : 0; }
    }

    if (pct) {
      const n = Math.round(p * 100);
      if (n !== lastPct) { lastPct = n; pct.textContent = `${n}% read`; }
    }

    if (!items.length) return;
    const line = sy + Math.min(vh * 0.3, 260);
    let active = -1;
    for (let i = 0; i < heads.length; i++) { if (heads[i] <= line) active = i; else break; }
    if (active === lastActive && !stale) return;
    stale = false;
    if (lastActive >= 0 && items[lastActive]) { items[lastActive].a.classList.remove('on'); items[lastActive].a.removeAttribute('aria-current'); }
    lastActive = active;
    if (active < 0) { ind?.classList.remove('on'); return; }
    const { a } = items[active];
    a.classList.add('on');
    a.setAttribute('aria-current', 'location');
    const row = rows[active];
    if (ind && row) {
      ind.style.transform = `translate3d(0,${row.y}px,0) scaleY(${row.h})`;
      ind.classList.add('on');
    }
    // Keep the active item in view when the list is taller than its sticky box.
    if (tocScroll && row && tocScroll.scrollHeight > tocScroll.clientHeight) {
      const want = row.y - tocScroll.clientHeight / 2;
      if (Math.abs(tocScroll.scrollTop - want) > tocScroll.clientHeight / 3) tocScroll.scrollTo({ top: want, behavior: 'smooth' });
    }
  };

  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
  const onResize = () => {
    if (mraf) return;
    mraf = requestAnimationFrame(() => { mraf = 0; measure(); update(); });
  };

  measure();
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('load', onResize);
  document.fonts?.ready.then(onResize).catch(noop);
  const ro = 'ResizeObserver' in window && article ? new ResizeObserver(onResize) : null;
  if (ro && article) ro.observe(article);

  // In-page anchors: eased glide to the heading, offset by its scroll-margin-top, then focus it for keyboard users.
  let cancelGlide = noop;
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = decodeURIComponent(a.getAttribute('href')!.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    const toPageTop = target === root;
    const margin = toPageTop ? 0 : parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = toPageTop ? 0 : Math.min(max, Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin));
    cancelGlide();
    cancelGlide = glide(y, () => {
      const focusEl = toPageTop ? root.querySelector<HTMLElement>('.rd-title') ?? target : target;
      if (!focusEl.hasAttribute('tabindex')) focusEl.setAttribute('tabindex', '-1');
      focusEl.focus({ preventScroll: true });
    });
    try { history.replaceState(history.state, '', toPageTop ? location.pathname + location.search : `#${id}`); } catch { /* sandboxed */ }
  };
  root.addEventListener('click', onClick);

  return () => {
    cancelGlide();
    if (raf) cancelAnimationFrame(raf);
    if (mraf) cancelAnimationFrame(mraf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('load', onResize);
    ro?.disconnect();
    root.removeEventListener('click', onClick);
  };
}

export default function ReaderFX({ scope }: { scope: Scope }) {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(ROOT[scope]);
    if (!root) return;
    const offs = [reveals(root, BLOCKS[scope])];
    if (scope === 'article') offs.push(reading(root));
    return () => offs.forEach((f) => f());
  }, [scope]);
  return null;
}
