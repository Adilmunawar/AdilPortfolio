/** Selected work (#work): stack depth, the crop pipeline sequence, screen galleries and drag-to-reveal. */
import { $, $$, clamp, onScrollFrame, onVisible, reduced, visibleInterval } from './util';

/* Crop pipeline (components/site/work/Pipeline.tsx): 01 Imagery, 02 Scan, 03 Boundaries, 04 Crop classes, 05 Sugarcane. */
const SEQ_N = 5;
/** Phones: how long each stage holds before the next (ms). It is the duration of the active segment's fill. */
const SEQ_DWELL = [1700, 2300, 2300, 2300, 3000];
/** Desktop: the least time a stage plays before scroll may move it on (ms); 02 waits for the full sweep. */
const SEQ_MIN = [650, 1800, 1150, 1350, 0];

type Seq = { drive: (tops: number[], cover: number[], sticks: number[], vh: number) => void; off: () => void };

/**
 * One state machine, two drivers. Desktop (over 900px): the panel's way into its sticky slot picks a target stage,
 * and stages step toward it no faster than SEQ_MIN, so a fast scroll still plays each one; scrolling back rewinds at
 * once. Phones: an auto-advancing loop clocked by CSS (animationend of the active segment), paused off screen, under
 * the next panel, or on hover. A tap on the art or a segment takes over until the panel leaves the screen.
 */
function pipeline(seq: HTMLElement, pi: number): Seq {
  const offs: (() => void)[] = [];
  const btns = $$('.sq-segs button', seq), labs = $$('.sq-labs > span', seq);
  const wide = matchMedia('(min-width: 901px)');
  let shown = Number(seq.dataset.st) || 4, target = shown, changed = 0, timer = 0;
  let user = false, vis = false, covered = false, first = true;

  const render = (s: number) => {
    seq.dataset.st = String(s);
    for (let k = 2; k <= SEQ_N; k++) seq.classList.toggle(`s${k}`, s >= k);
    btns.forEach((b, i) => { b.classList.toggle('on', i + 1 === s); b.classList.toggle('past', i + 1 < s); b.setAttribute('aria-pressed', String(i + 1 === s)); });
    labs.forEach((l, i) => { l.classList.toggle('on', i + 1 === s); l.classList.toggle('past', i + 1 < s); });
    seq.style.setProperty('--dw', `${SEQ_DWELL[s - 1]}ms`);
  };
  const go = (s: number) => { shown = s; changed = performance.now(); render(s); };
  const snap = (s: number) => { seq.classList.add('sq-snap'); go(s); void seq.offsetWidth; seq.classList.remove('sq-snap'); };
  const stop = () => { window.clearTimeout(timer); timer = 0; };
  const pause = () => seq.classList.toggle('paused', !vis || covered);
  const auto = () => !wide.matches;

  /* Desktop: step toward the scroll target, one stage at a time. */
  const step = () => {
    timer = 0;
    if (target <= shown) return;
    go(shown + 1);
    if (target > shown) timer = window.setTimeout(step, SEQ_MIN[shown - 1]);
  };
  const pump = () => {
    if (target < shown) { stop(); go(target); return; }
    if (target === shown || timer) return;
    timer = window.setTimeout(step, Math.max(0, SEQ_MIN[shown - 1] - (performance.now() - changed)));
  };

  const release = () => { user = false; seq.classList.remove('sq-user'); };
  const setMode = () => { stop(); release(); seq.classList.toggle('sq-auto', auto()); };
  const pick = (s: number) => { stop(); user = true; seq.classList.add('sq-user'); go(s); };

  /* Phones: when the active segment's fill ends the next stage starts; after 05 the loop rewinds to the imagery. */
  const onEnd = (e: AnimationEvent) => { if (e.animationName === 'sq-fill' && auto() && !user) go((shown % SEQ_N) + 1); };
  const onClick = (e: Event) => {
    const t = e.target as Element, b = t.closest<HTMLElement>('.sq-segs button');
    if (b) pick(Number(b.dataset.s) || 1);
    else if (!t.closest('.sq-ctl, .sq-leg')) pick((shown % SEQ_N) + 1);
  };
  seq.addEventListener('animationend', onEnd);
  seq.addEventListener('click', onClick);
  wide.addEventListener('change', setMode);
  offs.push(() => {
    stop();
    seq.removeEventListener('animationend', onEnd);
    seq.removeEventListener('click', onClick);
    wide.removeEventListener('change', setMode);
  });

  /* Off screen: hand control back, and on phones rewind so the next visit starts from the raw imagery. */
  offs.push(onVisible(seq, (v) => {
    vis = v;
    if (!v) { release(); if (auto() && shown !== 1) snap(1); }
    pause();
  }));

  /* The class images sit inside clipped wipes, which lazy loading may treat as hidden: fetch them now, near the viewport. */
  $$<HTMLImageElement>('img', seq).forEach((img) => { img.loading = 'eager'; });
  seq.classList.add('paused');
  setMode();
  if (seq.getBoundingClientRect().top > innerHeight) snap(1); else render(shown);

  return {
    drive(tops, cover, sticks, vh) {
      const a = clamp((vh - tops[pi]) / Math.max(1, vh - (sticks[pi] || 88)), 0, 1);
      const c = cover[pi] || 0;
      const cv = c > 0.85;
      if (cv !== covered) { covered = cv; pause(); }
      if (auto() || user) { first = false; return; }
      // Stages track the panel's arrival and finish by the time it sticks; 05 waits for the next panel to start over it.
      target = a < 0.3 ? 1 : a < 0.62 ? 2 : a < 0.9 ? 3 : c < 0.3 ? 4 : 5; // tuning knob
      if (first) { first = false; if (target !== shown) snap(target); return; }
      pump();
    },
    off: () => offs.forEach((f) => f()),
  };
}

export default function init(root: HTMLElement) {
  const offs: (() => void)[] = [];
  const stack = $('#sw-stack', root);
  if (!stack) return;
  const panels = $$('.sw-panel', stack);
  const dims = panels.map((el) => $('.sw-dim', el));
  const seqEl = $('.sw-seq', stack);
  const seq = seqEl ? pipeline(seqEl, panels.indexOf(seqEl.closest('.sw-panel') as HTMLElement)) : null;
  if (seq) offs.push(seq.off);

  /* Stack depth: as later panels slide over, earlier ones scale down and dim; deeper than two fade out (transform/opacity only). */
  let stickTops: number[] = [];
  const measure = () => { stickTops = panels.map((el) => parseFloat(getComputedStyle(el).top) || 88); };
  measure();
  addEventListener('resize', measure, { passive: true });
  offs.push(() => removeEventListener('resize', measure));
  const depth = () => {
    if (reduced()) { panels.forEach((el, i) => { el.style.transform = ''; el.style.opacity = ''; const d = dims[i]; if (d) d.style.opacity = '0'; }); return; }
    const vh = innerHeight, n = panels.length, pr = new Array<number>(n).fill(0);
    const tops = panels.map((el) => el.getBoundingClientRect().top); // every read before any write
    for (let i = 0; i < n - 1; i++) pr[i] = clamp((vh - tops[i + 1]) / Math.max(1, vh - (stickTops[i + 1] || 88)), 0, 1);
    seq?.drive(tops, pr, stickTops, vh);
    let acc = 0;
    for (let i = n - 1; i >= 0; i--) {
      acc = i === n - 1 ? 0 : pr[i] + (pr[i] >= 1 ? acc : 0);
      const d = Math.min(acc, 3.2);
      panels[i].style.transform = d ? `translate3d(0,${(-d * 4).toFixed(1)}px,0) scale(${(1 - 0.035 * d).toFixed(4)})` : '';
      panels[i].style.opacity = d > 2 ? clamp(3 - d, 0, 1).toFixed(3) : '';
      const dim = dims[i];
      if (dim) dim.style.opacity = (Math.min(d, 2) * 0.22).toFixed(3);
    }
  };
  offs.push(onScrollFrame(depth));

  /* Screen clusters: each window gets a slot (--s, 0 = front). Autoplay sends the front window to the back while on
     screen; clicking a window behind brings it forward and holds the cycle for a while. */
  $$('.sw-gal', root).forEach((g) => {
    const shots = $$<HTMLElement>('.gl-shot', g);
    const now = $('.gl-now', g);
    const n = shots.length;
    if (n < 2) return;
    let cur = 0, holdUntil = 0;
    const show = (i: number) => {
      cur = (i + n) % n;
      shots.forEach((f, j) => {
        const slot = (j - cur + n) % n;
        f.style.setProperty('--s', String(slot));
        f.classList.toggle('front', slot === 0);
      });
      if (now) now.innerHTML = `<b>${String(cur + 1).padStart(2, '0')}</b> / ${String(n).padStart(2, '0')}<em>${shots[cur].getAttribute('aria-label') ?? ''}</em>`;
    };
    const onClick = (e: Event) => {
      const f = (e.target as Element).closest<HTMLElement>('.gl-shot');
      if (!f || f.classList.contains('front')) return;
      holdUntil = Date.now() + 9000;
      show(Number(f.dataset.i) || 0);
    };
    g.addEventListener('click', onClick);
    offs.push(() => g.removeEventListener('click', onClick));
    show(0);
    offs.push(visibleInterval(g, 3600, () => { if (Date.now() >= holdUntil && !g.matches(':hover')) show(cur + 1); }));
  });

  /* Drag-to-reveal: mouse hover moves the divider; touch moves it while pressed (vertical scroll stays native). */
  $$('.sw-reveal', root).forEach((m) => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && !e.buttons) return;
      const r = m.getBoundingClientRect();
      m.style.setProperty('--x', clamp(((e.clientX - r.left) / r.width) * 100, 0, 100).toFixed(1) + '%');
    };
    m.addEventListener('pointermove', move, { passive: true });
    m.addEventListener('pointerdown', move, { passive: true });
    offs.push(() => { m.removeEventListener('pointermove', move); m.removeEventListener('pointerdown', move); });
  });

  return () => offs.forEach((f) => f());
}
