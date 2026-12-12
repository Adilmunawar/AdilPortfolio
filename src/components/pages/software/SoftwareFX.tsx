'use client';
/**
 * Behaviour for /software (renders nothing): one-time reveals, the PLRA before/after gauges and, on desktop
 * with a fine pointer, the pinned horizontal systems wall driven by scroll (transform only).
 * Ported from the inline script in design/hero-concepts/software.html; every selector is scoped to .xs-page.
 * Motion pass: text and lists reveal per panel or section, each diagram choreographs when the diagram itself is
 * on screen (so at 375px it is not spent while the visitor is still reading the panel title), scenes drift
 * against their panels in the pinned wall, and service cards tilt toward a fine pointer.
 */
import { useEffect } from 'react';

const pad = (n: number) => String(n).padStart(2, '0');

export default function SoftwareFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.xs-page');
    if (!root) return;
    const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
    const cleanups: (() => void)[] = [];
    const reduced = false; // ambient motion for every visitor, see fx/util.ts
    const pinnable = matchMedia('(min-width: 1024px) and (hover: hover)').matches && !reduced;
    const hasIO = 'IntersectionObserver' in window;

    // One-time reveals; pipelines only animate while visible. Panels and sections reveal as they enter
    // (in the pinned wall, once a quarter of the panel has slid in); diagrams reveal on their own canvas.
    const revealables = [...root.querySelectorAll<HTMLElement>('[data-reveal], .xs-stg, #xs-mx')];
    const diagrams = [...root.querySelectorAll<HTMLElement>('.xs-frame')]; // screenshot frames and diagram canvases
    const onEntries = (entries: IntersectionObserverEntry[]) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) { el.classList.add('xs-in'); if (el.hasAttribute('data-run')) el.classList.add('xs-run'); }
        else if (el.hasAttribute('data-run')) el.classList.remove('xs-run');
      }
    };
    if (hasIO) {
      const io = new IntersectionObserver(onEntries, pinnable ? { threshold: 0.25 } : { rootMargin: '0px 0px -12% 0px' });
      const dio = new IntersectionObserver(onEntries, { threshold: 0.35 });
      revealables.forEach((el) => io.observe(el));
      diagrams.forEach((el) => dio.observe(el));
      // Safety net: a hidden tab or a missed observer never leaves content invisible.
      const late = window.setTimeout(() => [...revealables, ...diagrams].forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.left < innerWidth) el.classList.add('xs-in');
      }), 2500);
      cleanups.push(() => { io.disconnect(); dio.disconnect(); clearTimeout(late); });
    } else {
      [...revealables, ...diagrams].forEach((el) => el.classList.add('xs-in', 'xs-run'));
    }
    const introRaf = requestAnimationFrame(() => $('#xs-intro')?.classList.add('xs-in'));
    cleanups.push(() => cancelAnimationFrame(introRaf));

    // PLRA gauges: needles settle to "after" when the panel enters; the toggle compares states.
    const gauges = [...root.querySelectorAll<HTMLElement>('#xs-gauges .xs-gauge')];
    const baButtons = [...root.querySelectorAll<HTMLButtonElement>('[data-ba]')];
    const setState = (s: 'before' | 'after') => {
      gauges.forEach((g) => {
        g.classList.toggle('xs-after', s === 'after');
        const b = g.querySelector('b');
        if (b) b.textContent = (s === 'after' ? b.dataset.a : b.dataset.b) ?? '';
      });
      baButtons.forEach((btn) => btn.setAttribute('aria-pressed', String(btn.dataset.ba === s)));
    };
    const onBa = (e: Event) => setState((e.currentTarget as HTMLElement).dataset.ba === 'after' ? 'after' : 'before');
    baButtons.forEach((btn) => btn.addEventListener('click', onBa));
    cleanups.push(() => baButtons.forEach((btn) => btn.removeEventListener('click', onBa)));
    setState('before');
    let settleTimer = 0;
    const g0 = $('#xs-gauges')?.closest('.xs-canvas');
    if (g0 && hasIO) {
      const gio = new IntersectionObserver((ents, obs) => {
        if (ents[0].isIntersecting) { settleTimer = window.setTimeout(() => setState('after'), reduced ? 0 : 700); obs.disconnect(); }
      }, { threshold: 0.5 });
      gio.observe(g0);
      cleanups.push(() => { gio.disconnect(); clearTimeout(settleTimer); });
    } else {
      setState('after');
    }

    // Desktop: pin the systems wall and translate the track with scroll progress.
    const wall = $('#xs-wall'), track = $('#xs-track'), bar = $('#xs-wall-bar'), counter = $('#xs-counter');
    if (wall && track && bar && counter) {
      const panels = track.children.length;
      const label = (i: number) => `${pad(i)} / ${pad(panels)}`;
      if (pinnable) {
        let dist = 0, top = 0, raf = 0;
        // Depth: each scene drifts against its panel in proportion to the panel's distance from the centre.
        const items = [...track.children] as HTMLElement[];
        const scenes = items.map((el) => el.querySelector<HTMLElement>('.xs-scene'));
        let centres: number[] = [];
        const update = () => {
          raf = 0;
          const p = dist ? Math.min(1, Math.max(0, (scrollY - top) / dist)) : 0;
          track.style.transform = `translate3d(${-p * dist}px, 0, 0)`;
          scenes.forEach((sc, i) => {
            if (!sc) return;
            const off = (centres[i] ?? 0) - p * dist - innerWidth / 2;
            sc.style.transform = `translate3d(${Math.max(-70, Math.min(70, -off * 0.07)).toFixed(1)}px, 0, 0)`;
          });
          bar.style.transform = `scaleX(${p})`;
          counter.textContent = label(Math.min(panels, Math.round(p * (panels - 1)) + 1));
        };
        const measure = () => {
          wall.classList.add('xs-pinned');
          track.style.transform = 'none';
          scenes.forEach((sc) => { if (sc) sc.style.transform = ''; });
          dist = Math.max(0, track.scrollWidth - innerWidth);
          centres = items.map((el) => el.offsetLeft + el.offsetWidth / 2);
          wall.style.height = `${dist + innerHeight}px`;
          top = wall.getBoundingClientRect().top + scrollY;
          update();
        };
        const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', measure);
        let alive = true;
        document.fonts?.ready.then(() => { if (alive) measure(); });
        measure();
        cleanups.push(() => {
          alive = false;
          removeEventListener('scroll', onScroll);
          removeEventListener('resize', measure);
          cancelAnimationFrame(raf);
          wall.classList.remove('xs-pinned');
          wall.style.height = '';
          track.style.transform = '';
          scenes.forEach((sc) => { if (sc) sc.style.transform = ''; });
        });
      } else if (hasIO) {
        // Stacked layout: the counter follows the panel nearest the top.
        const items = [...track.children];
        const obs = new IntersectionObserver((ents) => {
          for (const e of ents) if (e.isIntersecting) counter.textContent = label(items.indexOf(e.target) + 1);
        }, { rootMargin: '-40% 0px -55% 0px' });
        items.forEach((p) => obs.observe(p));
        cleanups.push(() => obs.disconnect());
      }
    }

    // Service cards: tilt toward a fine pointer and move the soft light with it (custom properties, one rAF per card).
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      root.querySelectorAll<HTMLElement>('#xs-svc-grid > li').forEach((li) => {
        let rect: DOMRect | null = null, raf = 0, px = 0.5, py = 0.5;
        const apply = () => {
          raf = 0;
          if (!rect) return;
          li.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
          li.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
          li.style.setProperty('--mx', `${(px * rect.width).toFixed(0)}px`);
          li.style.setProperty('--my', `${(py * rect.height).toFixed(0)}px`);
        };
        const enter = () => { rect = li.getBoundingClientRect(); };
        const move = (e: PointerEvent) => {
          if (!rect) rect = li.getBoundingClientRect();
          px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
          py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
          if (!raf) raf = requestAnimationFrame(apply);
        };
        const leave = () => {
          rect = null;
          cancelAnimationFrame(raf); raf = 0;
          li.style.setProperty('--rx', '0deg');
          li.style.setProperty('--ry', '0deg');
        };
        li.addEventListener('pointerenter', enter);
        li.addEventListener('pointermove', move);
        li.addEventListener('pointerleave', leave);
        cleanups.push(() => {
          cancelAnimationFrame(raf);
          li.removeEventListener('pointerenter', enter);
          li.removeEventListener('pointermove', move);
          li.removeEventListener('pointerleave', leave);
        });
      });
    }

    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
