/**
 * Contact: copy-email button; on fine pointers the magnetic email button (springs toward the pointer and settles
 * back, label and arrow trailing at their own depth, a darker fill growing from where the pointer entered) and a
 * soft glow that eases after the pointer across the section. Transform only, one rAF loop that sleeps when settled.
 */
import { $, fine, onVisible } from './util';

export default function contact(root: HTMLElement) {
  const offs: (() => void)[] = [];

  const cm = $<HTMLButtonElement>('#copymail', root);
  if (cm) {
    const email = cm.dataset.email ?? '';
    let t = 0;
    const copy = async () => {
      try { await navigator.clipboard.writeText(email); cm.textContent = 'Email copied'; } catch { cm.textContent = email; }
      cm.classList.remove('ok'); void cm.offsetWidth; cm.classList.add('ok');
      window.clearTimeout(t);
      t = window.setTimeout(() => { cm.textContent = 'Copy email'; cm.classList.remove('ok'); }, 1800);
    };
    cm.addEventListener('click', copy);
    offs.push(() => { cm.removeEventListener('click', copy); window.clearTimeout(t); });
  }

  if (!fine()) return () => offs.forEach((f) => f());

  const mag = $('#mag', root), label = mag ? $('span', mag) : null, arrow = mag ? $('svg', mag) : null;
  const glow = $('.c-glow', root);
  // m: magnet offset (px); g: glow position (px, section space). cur eases toward tgt.
  const cur = { mx: 0, my: 0, gx: 0, gy: 0 }, tgt = { mx: 0, my: 0, gx: 0, gy: 0 };
  let raf = 0, vis = false, rect: DOMRect | null = null, sec: DOMRect | null = null, glowOn = false;

  const frame = () => {
    raf = 0;
    let moving = false;
    for (const k of ['mx', 'my', 'gx', 'gy'] as const) {
      const d = tgt[k] - cur[k];
      if (Math.abs(d) > 0.05) { cur[k] += d * (k[0] === 'm' ? 0.16 : 0.08); moving = true; } else cur[k] = tgt[k];
    }
    if (mag) {
      const still = !cur.mx && !cur.my;
      mag.style.transform = still ? '' : `translate3d(${cur.mx.toFixed(2)}px,${cur.my.toFixed(2)}px,0)`;
      if (label) label.style.transform = still ? '' : `translate3d(${(cur.mx * 0.35).toFixed(2)}px,${(cur.my * 0.35).toFixed(2)}px,0)`;
      if (arrow) arrow.style.transform = still ? '' : `translate3d(${(cur.mx * 0.6).toFixed(2)}px,${(cur.my * 0.5).toFixed(2)}px,0)`;
    }
    if (glow && glowOn) glow.style.transform = `translate3d(${cur.gx.toFixed(1)}px,${cur.gy.toFixed(1)}px,0)`;
    if (moving && vis) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  if (mag) {
    const enter = (e: PointerEvent) => {
      rect = mag.getBoundingClientRect();
      // The fill grows from the entry point.
      mag.style.setProperty('--fx', `${(e.clientX - rect.left).toFixed(0)}px`);
      mag.style.setProperty('--fy', `${(e.clientY - rect.top).toFixed(0)}px`);
      mag.classList.add('hot');
    };
    const move = (e: PointerEvent) => {
      // The rect is cached on enter: the element moves under the pointer, so measuring it now would feed back.
      const r = rect ?? (rect = mag.getBoundingClientRect());
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      tgt.mx = dx * 0.22; tgt.my = dy * 0.32;
      kick();
    };
    const leave = () => { rect = null; tgt.mx = tgt.my = 0; mag.classList.remove('hot'); kick(); };
    mag.addEventListener('pointerenter', enter);
    mag.addEventListener('pointermove', move, { passive: true });
    mag.addEventListener('pointerleave', leave);
    offs.push(() => {
      mag.removeEventListener('pointerenter', enter);
      mag.removeEventListener('pointermove', move);
      mag.removeEventListener('pointerleave', leave);
      mag.style.transform = ''; if (label) label.style.transform = ''; if (arrow) arrow.style.transform = '';
    });
  }

  if (glow) {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = sec ?? (sec = root.getBoundingClientRect());
      tgt.gx = e.clientX - r.left; tgt.gy = e.clientY - r.top;
      if (!glowOn) { cur.gx = tgt.gx; cur.gy = tgt.gy; glowOn = true; root.classList.add('glow'); }
      kick();
    };
    const leave = () => { root.classList.remove('glow'); };
    const stale = () => { sec = null; };
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', leave);
    addEventListener('scroll', stale, { passive: true });
    addEventListener('resize', stale, { passive: true });
    offs.push(() => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', leave);
      removeEventListener('scroll', stale);
      removeEventListener('resize', stale);
    });
  }

  offs.push(onVisible(root, (v) => { vis = v; if (v) kick(); }));
  return () => { offs.forEach((f) => f()); if (raf) cancelAnimationFrame(raf); };
}
