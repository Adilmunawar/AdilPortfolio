/**
 * Ten-band stack. The deck opens from a closed pile as the section arrives and fans with scroll; the whole stage
 * drifts in parallax (the deck turns and rises a little, the readout floats against it) and, on fine pointers,
 * leans toward the pointer. All of that is a handful of custom properties eased in one rAF loop that runs only
 * while the section is on screen and something is still moving. One layer at a time slides out of the deck
 * (.bl-c, a CSS transition) with a readout of what it shows; the cycle pauses under the pointer and stops for
 * good once the visitor picks a layer from the list.
 */
import { bands } from '@/content/capabilities';
import { $, $$, clamp, fine, onScrollFrame, onVisible } from './util';

const CYCLE_MS = 3200;

export default function init(sec: HTMLElement) {
  const stack = $('#bands-stack', sec), list = $('#bands-list', sec), read = $('#bands-read', sec), stage = $('#bands-stage', sec);
  if (!stack || !list || !read || !stage) return;
  const layers = $$<HTMLElement>('.bl', stack);
  const buttons = $$<HTMLButtonElement>('button', list);
  const ri = $('#br-i', read), rk = $('#br-k', read), rn = $('#br-n', read), rd = $('#br-d', read);
  const hoverZone = $('.bands-in', sec) ?? sec;
  let user = false, vis = false, hold = false, idx = 0, timer = 0, raf = 0;

  // Eased state (cur) chasing targets (tgt). sp: layer spacing in px; ty: deck rise; rx/rz: deck lean; py: readout float.
  const cur = { sp: 0, ty: 0, rx: 0, rz: 0, py: 0 };
  const tgt = { sp: 6, ty: 0, rx: 0, rz: 0, py: 0 };
  const ptr = { x: 0, y: 0 };

  const write = () => {
    const s = stack.style;
    s.setProperty('--sp', cur.sp.toFixed(2));
    s.setProperty('--ty', `${cur.ty.toFixed(2)}px`);
    s.setProperty('--rx', `${cur.rx.toFixed(3)}deg`);
    s.setProperty('--rz', `${cur.rz.toFixed(3)}deg`);
    read.style.setProperty('--py', `${cur.py.toFixed(2)}px`);
  };

  const frame = () => {
    raf = 0;
    if (!vis) return;
    let moving = false;
    for (const k of Object.keys(cur) as (keyof typeof cur)[]) {
      const d = tgt[k] - cur[k];
      if (Math.abs(d) > 0.01) { cur[k] += d * (k === 'sp' ? 0.07 : 0.09); moving = true; } else cur[k] = tgt[k];
    }
    write();
    if (moving) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (vis && !raf) raf = requestAnimationFrame(frame); };

  let c = 0; // scroll position through the section: -0.5 entering .. 0.5 leaving
  const aim = (measure = true) => {
    if (measure) {
      const r = sec.getBoundingClientRect();
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height * 0.4), 0, 1);
      c = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1) - 0.5;
      tgt.sp = 4 + 10 * Math.sin((p * Math.PI) / 1.6);
      tgt.ty = -c * 46;
      tgt.py = c * 30;
    }
    tgt.rz = c * 7 + ptr.x * 4;
    tgt.rx = -ptr.y * 3.5;
    kick();
  };

  function select(k: string) {
    stack!.classList.toggle('pick', !!k);
    layers.forEach((el) => el.classList.toggle('on', el.dataset.k === k));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    const n = Math.max(0, bands.layers.findIndex((x) => x.k === k));
    const L = bands.layers[n];
    if (ri) ri.textContent = String(n + 1).padStart(2, '0');
    if (rk) rk.textContent = L.kind;
    if (rn) {
      rn.textContent = '';
      const sw = document.createElement('i');
      sw.style.background = L.swatch;
      rn.append(sw, L.name);
    }
    if (rd) rd.textContent = L.desc;
    // Restart the progress bars (CSS scaleX animations) for the autoplay; hidden once the visitor takes over.
    read!.classList.remove('run', 'swap');
    list!.classList.remove('run');
    void read!.offsetWidth;
    read!.classList.add('swap');
    read!.classList.toggle('run', !user);
    list!.classList.toggle('run', !user);
  }

  const schedule = () => {
    window.clearTimeout(timer);
    if (user || !vis || hold) return;
    timer = window.setTimeout(() => {
      if (document.hidden) { schedule(); return; }
      select(bands.layers[idx++ % bands.layers.length].k);
      schedule();
    }, CYCLE_MS);
  };

  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || !b.dataset.k) return;
    user = true;
    window.clearTimeout(timer);
    sec.classList.remove('hold');
    idx = bands.layers.findIndex((x) => x.k === b.dataset.k) + 1;
    select(b.dataset.k);
  };
  list.addEventListener('click', onClick);

  // Pause the cycle under the pointer; resume by replaying the current layer so the progress bar matches.
  const enter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || user) return;
    hold = true; sec.classList.add('hold'); window.clearTimeout(timer);
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || user || !hold) return;
    hold = false; sec.classList.remove('hold');
    select(bands.layers[(idx - 1 + bands.layers.length) % bands.layers.length].k);
    schedule();
  };
  hoverZone.addEventListener('pointerenter', enter);
  hoverZone.addEventListener('pointerleave', leave);

  // Pointer lean on the stage, fine pointers only.
  const useLean = fine();
  let sr: DOMRect | null = null; // stage rect, cached per hover and dropped on scroll
  const lean = (e: PointerEvent) => {
    const r = (sr ??= stage.getBoundingClientRect());
    ptr.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    ptr.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
    aim(false);
  };
  const unlean = () => { sr = null; ptr.x = ptr.y = 0; aim(false); };
  if (useLean) {
    stage.addEventListener('pointermove', lean, { passive: true });
    stage.addEventListener('pointerleave', unlean);
  }

  write();
  select(bands.layers[0].k);
  idx = 1;
  const offVis = onVisible(sec, (v) => {
    vis = v;
    // Coming on screen replays the current layer, so the progress bar starts with the timer.
    if (v) { aim(); if (!user && !hold) select(bands.layers[(idx - 1 + bands.layers.length) % bands.layers.length].k); schedule(); }
    else window.clearTimeout(timer);
  }, 0.15);
  const offScroll = onScrollFrame(() => { sr = null; if (vis) aim(); });

  return () => {
    offVis(); offScroll(); window.clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    list.removeEventListener('click', onClick);
    hoverZone.removeEventListener('pointerenter', enter);
    hoverZone.removeEventListener('pointerleave', leave);
    if (useLean) { stage.removeEventListener('pointermove', lean); stage.removeEventListener('pointerleave', unlean); }
  };
}
