/**
 * Ten-band stack: layers fan apart as the section crosses the viewport (transform only, via --z), one layer
 * lifts at a time with its name. Cycles while on screen until the visitor picks a layer from the list.
 */
import { bands } from '@/content/capabilities';
import { $, $$, clamp, onScrollFrame, onVisible, reduced } from './util';

export default function init(sec: HTMLElement) {
  const stack = $('#bands-stack', sec), list = $('#bands-list', sec), tag = $('#bands-tag', sec);
  if (!stack || !list || !tag) return;
  const layers = $$<HTMLElement>('.bl', stack);
  const buttons = $$<HTMLButtonElement>('button', list);
  let spread = 4, pick = '', user = false, vis = false, idx = 0;

  const place = () => layers.forEach((el, i) => el.style.setProperty('--z', (i * spread).toFixed(1)));
  function select(k: string) {
    pick = k;
    stack!.classList.toggle('pick', !!k);
    layers.forEach((el) => el.classList.toggle('on', el.dataset.k === k));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    const L = bands.layers.find((x) => x.k === k);
    tag!.textContent = L ? `${L.name} · ${L.kind}` : bands.defaultTag;
  }
  function onScroll() {
    if (!vis) return;
    const r = sec.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height * 0.4), 0, 1);
    const next = reduced() ? 20 : 3 + 19 * Math.sin((p * Math.PI) / 1.6);
    if (Math.abs(next - spread) > 0.4) { spread = next; place(); }
  }
  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b) return;
    user = true;
    select(pick === b.dataset.k ? '' : b.dataset.k || '');
  };
  list.addEventListener('click', onClick);

  place();
  select('');
  const offVis = onVisible(sec, (v) => { vis = v; if (v) onScroll(); }, 0.2);
  const offScroll = onScrollFrame(onScroll);
  const timer = window.setInterval(() => {
    if (!vis || user || reduced() || document.hidden) return;
    select(bands.layers[idx++ % bands.layers.length].k);
  }, 2400);

  return () => { offVis(); offScroll(); window.clearInterval(timer); list.removeEventListener('click', onClick); };
}
