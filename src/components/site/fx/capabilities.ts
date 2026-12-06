/**
 * Capabilities architecture: wires between the real node rectangles, packets that travel them (SVG animateMotion),
 * focus on click or hover, and a slow focus cycle while on screen until the visitor picks a discipline.
 * Wide layout (4 columns): horizontal curves for every edge. Narrow (rows, < 1100px): only neighbouring layers,
 * routed through the gaps so no wire crosses a card.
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
  let focusKey = '';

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
    $$<SVGElement>('.aw, .apk', aw!).forEach((e) => e.classList.toggle('hit', !!focusKey && (e.dataset.a === focusKey || e.dataset.b === focusKey)));
  }

  function draw() {
    const b = arch!.getBoundingClientRect();
    if (!b.width) return;
    const cols = $$('.arch-col', arch!);
    const layer = (el: Element) => cols.indexOf(el.closest('.arch-col') as HTMLElement);
    const wide = getComputedStyle(arch!).gridTemplateColumns.split(' ').length >= 4;
    let d = '';
    edges.forEach(([a, c], i) => {
      const nA = nodeEl(a), nB = nodeEl(c);
      if (!nA || !nB) return;
      if (!wide && layer(nB) - layer(nA) !== 1) return;
      const A = nA.getBoundingClientRect(), B = nB.getBoundingClientRect();
      let path: string;
      if (wide) {
        const x1 = A.right - b.left, y1 = A.top + A.height / 2 - b.top, x2 = B.left - b.left, y2 = B.top + B.height / 2 - b.top, mx = (x1 + x2) / 2;
        path = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      } else {
        const x1 = A.left + A.width / 2 - b.left, y1 = A.bottom - b.top, x2 = B.left + B.width / 2 - b.left, y2 = B.top - b.top, my = (y1 + y2) / 2;
        path = `M${x1.toFixed(1)} ${y1.toFixed(1)} C${x1.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
      }
      const dur = (2.6 + (i % 5) * 0.35).toFixed(2), beg = ((i * 0.37) % 2.6).toFixed(2);
      d += `<path id="aw${i}" class="aw" data-a="${a}" data-b="${c}" d="${path}"/>`;
      if (!reduced()) d += `<circle class="apk" data-a="${a}" data-b="${c}" r="3"><animateMotion dur="${dur}s" begin="-${beg}s" repeatCount="indefinite"><mpath href="#aw${i}"/></animateMotion></circle>`;
    });
    aw!.setAttribute('viewBox', `0 0 ${b.width.toFixed(0)} ${b.height.toFixed(0)}`);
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
    if (!vis || userPicked || reduced() || document.hidden) return;
    focusKey = KEYS[ki++ % KEYS.length];
    applyFocus();
  }, 3200);

  let raf = 0;
  const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  addEventListener('resize', redraw, { passive: true });
  document.fonts?.ready.then(redraw);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(redraw) : null;
  ro?.observe(arch);
  redraw();

  return () => {
    offVis(); window.clearInterval(timer); cancelAnimationFrame(raf); ro?.disconnect();
    removeEventListener('resize', redraw);
    buttons.forEach((btn) => { btn.removeEventListener('click', onClick); btn.removeEventListener('pointerenter', onEnter); });
  };
}
