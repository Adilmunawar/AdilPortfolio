'use client';
/**
 * Behaviour loader for the server-rendered home page. Renders nothing.
 * Core (reveals, counters, nav, progress bar) runs at once; every other section's behaviour module is
 * imported only when its section comes within ~600px of the viewport, so the page ships almost no JS up front.
 * A module lives in ./fx/<name>.ts and exports default (root: HTMLElement) => void | cleanup.
 */
import { useEffect } from 'react';
import type { FxModule } from './fx/util';

const SECTIONS: { id: string; load: () => Promise<FxModule>; eager?: boolean }[] = [
  { id: 'hero', load: () => import('./fx/hero'), eager: true },
  { id: 'stats', load: () => import('./fx/stats') },
  { id: 'activity', load: () => import('./fx/activity') },
  { id: 'roles', load: () => import('./fx/roles') },
  { id: 'work', load: () => import('./fx/work') },
  { id: 'capabilities', load: () => import('./fx/capabilities') },
  { id: 'bands', load: () => import('./fx/bands') },
  { id: 'projects', load: () => import('./fx/projects') },
  { id: 'zenith', load: () => import('./fx/zenith') },
  { id: 'recommendations', load: () => import('./fx/recommendations') },
  { id: 'contact', load: () => import('./fx/contact') },
];

export default function SiteFX() {
  useEffect(() => {
    let cleanups: (() => void)[] = [];
    let cancelled = false;
    import('./fx/core').then((m) => { if (!cancelled) { const c = m.default(); if (c) cleanups.push(c); } });

    const start = (s: (typeof SECTIONS)[number], el: HTMLElement) =>
      s.load().then((m) => { if (cancelled) return; const c = m.default(el); if (c) cleanups.push(c); }).catch(() => {});

    const io = 'IntersectionObserver' in window
      ? new IntersectionObserver((es) => {
          for (const e of es) {
            if (!e.isIntersecting) continue;
            io!.unobserve(e.target);
            const s = SECTIONS.find((x) => x.id === (e.target as HTMLElement).id);
            if (s) start(s, e.target as HTMLElement);
          }
        }, { rootMargin: '600px 0px 600px 0px' })
      : null;

    for (const s of SECTIONS) {
      const el = document.getElementById(s.id);
      if (!el) continue;
      if (s.eager || !io) start(s, el); else io.observe(el);
    }
    return () => { cancelled = true; io?.disconnect(); cleanups.forEach((c) => c()); cleanups = []; };
  }, []);
  return null;
}
