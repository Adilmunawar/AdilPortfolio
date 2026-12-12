/**
 * Capabilities architecture: wires between the real node rectangles, packets that travel them (SVG animateMotion),
 * focus on click or hover, and a slow focus cycle while on screen until the visitor picks a discipline.
 * Wide layout (4 columns): horizontal curves for every edge. Narrow (rows, < 1100px): only neighbouring layers,
 * routed through the gaps so no wire crosses a card.
 * Build sequence (CSS in motion-home-a.css, keyed off .in): the layers appear in order and every wire is traced
 * by a light pulse (.at, pathLength 1) as its source layer lands, then its packets join. #arch gets .drawn once
 * the sequence is over, so later redraws (resize, fonts) never replay it. After that, each focus change sends a
 * trace along the wires of the focused discipline, in the direction data flows.
 */
import { capabilities } from '@/content/capabilities';
import { $, $$, fine, onVisible, reduced } from './util';

const KEYS = ['eo', 'ml', 'ag', 'inf', 'ent'];

export default function init(root: HTMLElement) {
  const arch = $('#arch', root), aw = $<SVGSVGElement>('#arch-wires', root);
  if (!arch || !aw) return;
  const anodes = $$<HTMLElement>('[data-n]', arch);
  const edges: [string, string][] = capabilities.edges.map(([a, b]) => [a, b]);
  $$<HTMLElement>('.ao', arch).forEach((p) => (p.dataset.p || '').split(' ').filter(Boolean).forEach((k) => edges.push([k, p.dataset.n || ''])));
  const nodeEl = (k: string) => arch.querySelector<HTMLElement>(`[data-n="${k}"]`);
  let focusKey = '', traced = '', lastVb = '', lastD = '';

  function related(k: string) {
    const set = new Set([k]);
    edges.forEach(([a, b]) => { if (a === k) set.add(b); if (b === k) set.add(a); });
    if (k === 'inf' || k === 'ent') edges.forEach(([a, b]) => { if (b === k && KEYS.slice(0, 3).includes(a)) set.add(a); });
    return set;
  }

  function applyFocus() {
    const rel = focusKey ? related(focusKey) : null;
    arch!.classList.toggle('focus', !!focusKey);
    anodes.forEach((n) => {
      n.classList.toggle('hit', !!rel && rel.has(n.dataset.n || ''));
      if (n.tagName === 'BUTTON') n.setAttribute('aria-pressed', String(n.dataset.n === focusKey));
    });
    $$<SVGElement>('.aw, .apk, .at', aw!).forEach((e) => e.classList.toggle('hit', !!focusKey && (e.dataset.a === focusKey || e.dataset.b === focusKey)));
    trace();
  }

  /** Restart the light trace on the focused wires (one style flush for all of them). */
  function trace() {
    if (traced === focusKey || !arch!.classList.contains('drawn')) return;
    traced = focusKey;
    const all = $$<SVGElement>('.at', aw!);
    all.forEach((e) => e.classList.remove('run'));
    if (!focusKey) return;
    void aw!.getBoundingClientRect();
    all.forEach((e) => { if (e.classList.contains('hit')) e.classList.add('run'); });
  }

  /** Layout box relative to #arch's padding box (where the svg sits). Offsets ignore transforms, so the intro
   *  translate/scale on the nodes, .rise and the pressed-node lift never bend the wires. */
  function box(el: HTMLElement) {
    let left = 0, top = 0;
    for (let e: HTMLElement | null = el; e && e !== arch; e = e.offsetParent as HTMLElement | null) { left += e.offsetLeft; top += e.offsetTop; }
    return { left, top, width: el.offsetWidth, height: el.offsetHeight, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
  }

  function draw() {
    const b = { width: arch!.clientWidth, height: arch!.clientHeight, left: 0, top: 0 };
    if (!b.width) return;
    const cols = $$('.arch-col', arch!);
    const layer = (el: Element) => cols.indexOf(el.closest('.arch-col') as HTMLElement);
    const wide = getComputedStyle(arch!).gridTemplateColumns.split(' ').length >= 4;
    let d = '';
    edges.forEach(([a, c], i) => {
      const nA = nodeEl(a), nB = nodeEl(c);
      if (!nA || !nB) return;
      if (!wide && layer(nB) - layer(nA) !== 1) return;
      const A = box(nA), B = box(nB);
      let path: string;
      if (wide) {
        const x1 = A.right - b.left, y1 = A.top + A.height / 2 - b.top, x2 = B.left - b.left, y2 = B.top + B.height / 2 - b.top, mx = (x1 + x2) / 2;
        path = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        const x1 = A.left + A.width / 2 - b.left, y1 = A.bottom - b.top, x2 = B.left + B.width / 2 - b.left, y2 = B.top - b.top, my = (y1 + y2) / 2;
        path = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${x1.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const dur = (2.6 + (i % 5) * 0.35).toFixed(2), beg = ((i * 0.37) % 2.6).toFixed(2);
      // Intro delay: the wire is traced as its source layer lands (matches the --c column delays in CSS).
      const w = (0.3 + Math.max(0, layer(nA)) * 0.65 + (i % 4) * 0.05).toFixed(2);
      const ab = `data-a="${a}" data-b="${c}" style="--w:${w}s"`;
      d += `<path id="aw${i}" class="aw" ${ab} d="${path}"/><path class="at" ${ab} pathLength="1" d="${path}"/>`;
      if (!reduced()) d += `<g class="apk" ${ab}><circle class="apk-h" r="7"/><circle r="3"/><animateMotion dur="${dur}s" begin="-${beg}s" repeatCount="indefinite"><mpath href="#aw${i}"/></animateMotion></g>`;
    });
    const vb = `0 0 ${b.width.toFixed(0)} ${b.height.toFixed(0)}`;
    // Same geometry as last time (fonts.ready, a no-op resize): keep the DOM so running motion never restarts.
    if (vb === lastVb && d === lastD) return;
    lastVb = vb; lastD = d; traced = '';
    aw!.setAttribute('viewBox', vb);
    aw!.innerHTML = d;
    applyFocus();
  }

  let userPicked = false, vis = false, ki = 0;
  const pick = (k: string, toggle: boolean) => { userPicked = true; focusKey = toggle && focusKey === k ? '' : k; applyFocus(); };
  const buttons = $$<HTMLButtonElement>('button.key', arch);
  const onClick = (e: Event) => pick((e.currentTarget as HTMLElement).dataset.n || '', true);
  const onEnter = (e: Event) => pick((e.currentTarget as HTMLElement).dataset.n || '', false);
  buttons.forEach((btn) => { btn.addEventListener('click', onClick); if (fine()) btn.addEventListener('pointerenter', onEnter); });

  const offVis = onVisible(arch, (v) => {
    vis = v;
    if (typeof aw.pauseAnimations === 'function') { if (v && !reduced()) aw.unpauseAnimations(); else aw.pauseAnimations(); }
  }, 0.15);
  const timer = window.setInterval(() => {
    if (!vis || userPicked || reduced() || document.hidden || !arch.classList.contains('drawn')) return;
    focusKey = KEYS[ki++ % KEYS.length];
    applyFocus();
  }, 3200);

  // Mark the build sequence done about 3.8s after the reveal (core.ts adds .in), whichever loads first.
  let doneT = 0;
  const settle = () => { if (!doneT) doneT = window.setTimeout(() => { arch.classList.add('drawn'); redraw(); }, 3800); };
  let mo: MutationObserver | null = null;
  if (arch.classList.contains('in')) settle();
  else if ('MutationObserver' in window) {
    mo = new MutationObserver(() => { if (arch.classList.contains('in')) { mo?.disconnect(); settle(); } });
    mo.observe(arch, { attributes: true, attributeFilter: ['class'] });
  } else arch.classList.add('drawn');

  let raf = 0;
  const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  addEventListener('resize', redraw, { passive: true });
  document.fonts?.ready.then(redraw);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(redraw) : null;
  ro?.observe(arch);
  redraw();

  return () => {
    offVis(); window.clearInterval(timer); cancelAnimationFrame(raf); ro?.disconnect(); mo?.disconnect(); window.clearTimeout(doneT);
    removeEventListener('resize', redraw);
    buttons.forEach((btn) => { btn.removeEventListener('click', onClick); btn.removeEventListener('pointerenter', onEnter); });
  };
}
