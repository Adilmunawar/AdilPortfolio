/** Selected work (#work): stack depth, crop-layer tabs, screen galleries and drag-to-reveal. */
import { $, $$, clamp, onScrollFrame, reduced, visibleInterval } from './util';

const CROP_ORDER = ['img', 'parcels', 'crops', 'cane', 'maize'];

export default function init(root: HTMLElement) {
  const offs: (() => void)[] = [];
  const stack = $('#sw-stack', root);
  if (!stack) return;
  const panels = $$('.sw-panel', stack);
  const dims = panels.map((el) => $('.sw-dim', el));

  /* Stack depth: as later panels slide over, earlier ones scale down and dim; deeper than two fade out (transform/opacity only). */
  let stickTops: number[] = [];
  const measure = () => { stickTops = panels.map((el) => parseFloat(getComputedStyle(el).top) || 88); };
  measure();
  addEventListener('resize', measure, { passive: true });
  offs.push(() => removeEventListener('resize', measure));
  const depth = () => {
    if (reduced()) { panels.forEach((el, i) => { el.style.transform = ''; el.style.opacity = ''; const d = dims[i]; if (d) d.style.opacity = '0'; }); return; }
    const vh = innerHeight, n = panels.length, pr = new Array<number>(n).fill(0);
    for (let i = 0; i < n - 1; i++) {
      const stickTop = stickTops[i + 1] || 88, nt = panels[i + 1].getBoundingClientRect().top;
      pr[i] = clamp((vh - nt) / Math.max(1, vh - stickTop), 0, 1);
    }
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

  /* Crop layers: tabs, plus a slow autoplay while on screen until the visitor picks a layer. */
  const crops = $('.sw-crops', root);
  if (crops) {
    const setLayer = (k: string) => { crops.dataset.l = k; $$('.cl-tabs button', crops).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k))); };
    const onTab = (e: Event) => { const b = (e.target as Element).closest<HTMLElement>('.cl-tabs button'); if (!b || !b.dataset.k) return; crops.dataset.user = '1'; setLayer(b.dataset.k); };
    crops.addEventListener('click', onTab);
    offs.push(() => crops.removeEventListener('click', onTab));
    if (!reduced()) offs.push(visibleInterval(crops, 2600, () => {
      if (crops.dataset.user) return;
      const next = CROP_ORDER[(CROP_ORDER.indexOf(crops.dataset.l || 'crops') + 1) % CROP_ORDER.length];
      setLayer(next);
    }));
  }

  /* Screen galleries: the rail picks a screen; autoplay while on screen until the visitor picks one. */
  $$('.sw-gal', root).forEach((g) => {
    const shots = $$('.gl-shot', g), thumbs = $$('.gl-th', g);
    if (shots.length < 2) return;
    const show = (i: number) => { shots.forEach((f, j) => f.classList.toggle('on', j === i)); thumbs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); g.dataset.i = String(i); };
    const onThumb = (e: Event) => { const b = (e.target as Element).closest<HTMLElement>('.gl-th'); if (!b) return; g.dataset.user = '1'; show(Number(b.dataset.i) || 0); };
    g.addEventListener('click', onThumb);
    offs.push(() => g.removeEventListener('click', onThumb));
    if (!reduced()) offs.push(visibleInterval(g, 3400, () => { if (!g.dataset.user) show(((Number(g.dataset.i) || 0) + 1) % shots.length); }));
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
