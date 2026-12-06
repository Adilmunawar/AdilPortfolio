/**
 * Ten-band stack: the deck fans apart as the section crosses the viewport (transform only, via --z), and one
 * layer at a time slides out in front of the deck so its whole image reads, with a readout of what it shows.
 * Cycles while on screen until the visitor picks a layer from the list.
 */
import { bands } from '@/content/capabilities';
import { $, $$, clamp, onScrollFrame, onVisible, reduced } from './util';

const CYCLE_MS = 3200;

export default function init(sec: HTMLElement) {
  const stack = $('#bands-stack', sec), list = $('#bands-list', sec), read = $('#bands-read', sec);
  if (!stack || !list || !read) return;
  const layers = $$<HTMLElement>('.bl', stack);
  const buttons = $$<HTMLButtonElement>('button', list);
  const ri = $('#br-i', read), rk = $('#br-k', read), rn = $('#br-n', read), rd = $('#br-d', read);
  let spread = 6, pick = '', user = false, vis = false, idx = 0;

  const place = () => layers.forEach((el, i) => {
    el.style.setProperty('--z', (i * spread).toFixed(1));
    el.style.setProperty('--top', ((layers.length - 1) * spread).toFixed(1));
  });

  function select(k: string) {
    pick = k;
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
    // Restart the progress bar (a CSS scaleX animation) for the autoplay; hidden once the visitor takes over.
    read!.classList.remove('run');
    void read!.offsetWidth;
    read!.classList.toggle('run', !user && !reduced());
  }

  function onScroll() {
    if (!vis) return;
    const r = sec.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / (innerHeight + r.height * 0.4), 0, 1);
    const next = reduced() ? 12 : 4 + 10 * Math.sin((p * Math.PI) / 1.6);
    if (Math.abs(next - spread) > 0.4) { spread = next; place(); }
  }

  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button');
    if (!b || !b.dataset.k) return;
    user = true;
    idx = bands.layers.findIndex((x) => x.k === b.dataset.k) + 1;
    select(b.dataset.k);
  };
  list.addEventListener('click', onClick);

  place();
  select(bands.layers[0].k);
  idx = 1;
  const offVis = onVisible(sec, (v) => { vis = v; if (v) onScroll(); }, 0.2);
  const offScroll = onScrollFrame(onScroll);
  const timer = window.setInterval(() => {
    if (!vis || user || reduced() || document.hidden) return;
    select(bands.layers[idx++ % bands.layers.length].k);
  }, CYCLE_MS);

  return () => { offVis(); offScroll(); window.clearInterval(timer); list.removeEventListener('click', onClick); };
}
