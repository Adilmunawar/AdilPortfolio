/** Page-wide behaviour: scroll reveals, number counters, sticky nav, mobile sheet, progress bar, loop pausing. */
import { $, $$, fmt, onScrollFrame, reduced } from './util';

function countUp(el: HTMLElement) {
  const end = Number(el.dataset.count);
  if (!Number.isFinite(end)) return;
  if (reduced()) { el.textContent = fmt(end); return; }
  const t0 = performance.now(), dur = 1500;
  const step = (t: number) => { const p = Math.min((t - t0) / dur, 1); el.textContent = fmt(end * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

export default function core(): () => void {
  const offs: (() => void)[] = [];

  // Reveals: [data-reveal] and .wipe get .in when they enter; counters inside them count up once.
  const reveal = (el: Element) => { el.classList.add('in'); $$<HTMLElement>('[data-count]', el).forEach(countUp); };
  const targets = $$('[data-reveal], .wipe');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    targets.forEach((el) => io.observe(el));
    offs.push(() => io.disconnect());
    // Safety net: a hidden tab or a missed observer never leaves content invisible.
    const late = window.setTimeout(() => targets.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) reveal(el); }), 2500);
    offs.push(() => window.clearTimeout(late));
  } else targets.forEach(reveal);

  // Pause looping SVG motion while a section is off screen.
  const loops = ['#work', '#capabilities', '#toolkit', '#services', '#cases'].map((s) => $(s)).filter(Boolean) as HTMLElement[];
  if (loops.length && 'IntersectionObserver' in window) {
    const lio = new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle('paused', !e.isIntersecting); });
    loops.forEach((el) => { el.classList.add('paused'); lio.observe(el); });
    offs.push(() => lio.disconnect());
  }

  // Nav: solid after the hero; progress bar.
  const top = $('#top'), progress = $('#progress');
  offs.push(onScrollFrame(() => {
    const sy = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? sy / max : 0})`;
    top?.classList.toggle('solid', sy > innerHeight * 0.6);
  }));

  // Mobile sheet.
  const sheet = $('#sheet'), mb = $('#menu-btn');
  if (sheet && mb) {
    const toggle = () => { const o = !sheet.classList.contains('open'); sheet.classList.toggle('open', o); sheet.setAttribute('aria-hidden', String(!o)); mb.setAttribute('aria-expanded', String(o)); };
    const close = (e: Event) => { if ((e.target as Element).closest('a')) { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); mb.setAttribute('aria-expanded', 'false'); } };
    mb.addEventListener('click', toggle); sheet.addEventListener('click', close);
    offs.push(() => { mb.removeEventListener('click', toggle); sheet.removeEventListener('click', close); });
  }
  return () => offs.forEach((f) => f());
}
