/**
 * Drifting rows (Marquee.tsx, used by #toolkit and the #proof badge wall), driven through the CSS animation itself:
 * the loop stays a compositor `@keyframes mq-x`, this only eases its playbackRate. Rows speed up with scroll
 * velocity, follow the scroll direction, and glide to a stop under the pointer (or a held finger) instead of
 * freezing. Off screen every row is paused and the section gets `.paused`, so its other loops stop too.
 */
import { $$, onScrollFrame, onVisible } from './util';

type Row = { el: HTMLElement; anim: Animation; rate: number; hold: boolean };

export default function init(root: HTMLElement) {
  const tracks = $$<HTMLElement>('.mq-track', root);
  if (!tracks.length || typeof tracks[0].getAnimations !== 'function') return;
  const rows: Row[] = [];
  for (const t of tracks) {
    const anim = t.getAnimations()[0];
    const el = t.closest<HTMLElement>('.mq-row');
    if (!anim || !el) continue;
    // Rows may run backwards (scrolling up). A reversed animation stops at time 0, so park the clock many loops in.
    const d = Number(anim.effect?.getComputedTiming().duration) || 0;
    if (d) anim.currentTime = (Number(anim.currentTime) || 0) % d + d * 400;
    rows.push({ el, anim, rate: 1, hold: false });
  }
  if (!rows.length) return;
  root.classList.add('mqfx');

  let vis = false, raf = 0, dirSign = 1, vel = 0, lastY = scrollY, lastT = performance.now();

  const setRate = (r: Row, v: number) => {
    r.rate = v;
    // updatePlaybackRate keeps the position and syncs with the compositor; the setter is the fallback.
    if (typeof r.anim.updatePlaybackRate === 'function') r.anim.updatePlaybackRate(v); else r.anim.playbackRate = v;
  };

  const frame = () => {
    raf = 0;
    if (!vis) return;
    vel *= 0.9; // velocity decays once scrolling stops
    const boost = Math.min(Math.abs(vel) * 1.4, 3.5);
    let busy = Math.abs(vel) > 0.01;
    for (const r of rows) {
      const target = r.hold ? 0 : dirSign * (1 + boost);
      const next = r.rate + (target - r.rate) * (r.hold ? 0.09 : 0.075);
      if (Math.abs(target - next) < 0.004) { if (r.rate !== target) setRate(r, target); }
      else { setRate(r, next); busy = true; }
    }
    if (busy) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (vis && !raf) raf = requestAnimationFrame(frame); };

  const offScroll = onScrollFrame(() => {
    const now = performance.now(), y = scrollY, dt = Math.max(8, now - lastT), dy = y - lastY;
    lastY = y; lastT = now;
    if (!vis || !dy) return;
    vel = vel * 0.6 + (dy / dt) * 0.4; // px per ms, smoothed
    if (Math.abs(dy) > 2) dirSign = dy > 0 ? 1 : -1;
    kick();
  });

  const offVis = onVisible(root, (v) => {
    vis = v;
    root.classList.toggle('paused', !v);
    for (const r of rows) { if (v) r.anim.play(); else r.anim.pause(); }
    if (v) { lastY = scrollY; lastT = performance.now(); kick(); }
  });

  // Hover (fine pointers) and press-and-hold (touch) glide a row to a stop; leaving lets it pick up again.
  const offs: (() => void)[] = [];
  for (const r of rows) {
    // Mouse: hover holds. Touch and pen: a press holds until it lifts or turns into a scroll.
    const on = (e: PointerEvent) => { if ((e.type === 'pointerenter') !== (e.pointerType === 'mouse')) return; r.hold = true; kick(); };
    const off = (e: PointerEvent) => { if (e.type === 'pointerup' && e.pointerType === 'mouse') return; r.hold = false; kick(); };
    r.el.addEventListener('pointerenter', on);
    r.el.addEventListener('pointerleave', off);
    r.el.addEventListener('pointerdown', on, { passive: true });
    r.el.addEventListener('pointerup', off, { passive: true });
    r.el.addEventListener('pointercancel', off, { passive: true });
    offs.push(() => {
      r.el.removeEventListener('pointerenter', on);
      r.el.removeEventListener('pointerleave', off);
      r.el.removeEventListener('pointerdown', on);
      r.el.removeEventListener('pointerup', off);
      r.el.removeEventListener('pointercancel', off);
    });
  }

  return () => {
    offScroll(); offVis(); offs.forEach((f) => f());
    if (raf) cancelAnimationFrame(raf);
    root.classList.remove('mqfx');
    for (const r of rows) { r.anim.playbackRate = 1; r.anim.play(); }
  };
}
