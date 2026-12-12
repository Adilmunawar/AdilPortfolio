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
  { id: 'hero', load: () => import(/* webpackChunkName: "site-fx" */ './fx/hero'), eager: true },
  { id: 'top', load: () => import(/* webpackChunkName: "site-fx" */ './fx/nav'), eager: true },
  { id: 'stats', load: () => import(/* webpackChunkName: "site-fx" */ './fx/stats') },
  { id: 'activity', load: () => import(/* webpackChunkName: "site-fx" */ './fx/activity') },
  { id: 'roles', load: () => import(/* webpackChunkName: "site-fx" */ './fx/roles') },
  { id: 'work', load: () => import(/* webpackChunkName: "site-fx" */ './fx/work') },
  { id: 'capabilities', load: () => import(/* webpackChunkName: "site-fx" */ './fx/capabilities') },
  { id: 'bands', load: () => import(/* webpackChunkName: "site-fx" */ './fx/bands') },
  { id: 'toolkit', load: () => import(/* webpackChunkName: "site-fx" */ './fx/marquee') },
  { id: 'cases', load: () => import(/* webpackChunkName: "site-fx" */ './fx/cards') },
  { id: 'notes', load: () => import(/* webpackChunkName: "site-fx" */ './fx/cards') },
  { id: 'proof', load: () => import(/* webpackChunkName: "site-fx" */ './fx/marquee') },
  { id: 'projects', load: () => import(/* webpackChunkName: "site-fx" */ './fx/projects') },
  { id: 'zenith', load: () => import(/* webpackChunkName: "site-fx" */ './fx/zenith') },
  { id: 'recommendations', load: () => import(/* webpackChunkName: "site-fx" */ './fx/recommendations') },
  { id: 'contact', load: () => import(/* webpackChunkName: "site-fx" */ './fx/contact') },
];

export default function SiteFX() {
  useEffect(() => {
    let cleanups: (() => void)[] = [];
    let cancelled = false;
    import(/* webpackChunkName: "site-fx" */ './fx/core').then((m) => { if (!cancelled) { const c = m.default(); if (c) cleanups.push(c); } });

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
