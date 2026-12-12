/**
 * Projects index: kind filters (All, Models, Products, Open source). Rows are server HTML; this toggles .hide and
 * animates the change with FLIP (transform and opacity only): leaving rows fade out where they stood, the rest close
 * up from their old places, new rows rise in a short stagger, and the visible count ticks to its new value.
 * The filter counts tick up once when the bar first comes into view.
 */
import { $, $$, onVisible } from './util';

const EASE = 'cubic-bezier(.2,.8,.2,1)';
const label = (n: number) => `${n} ${n === 1 ? 'project' : 'projects'}`;

export default function projects(root: HTMLElement) {
  const bar = $('#pfilters', root), list = $('#plist', root), live = $('#pcount', root), shown = $('#pcv', root);
  if (!bar || !list) return;
  const rows = $$<HTMLElement>('.prow', root);
  const buttons = $$<HTMLButtonElement>('.filter', bar);
  const canAnimate = typeof list.animate === 'function';
  let current = rows.length;
  const rafs = new Set<number>();

  // Number tick, rAF only while it runs.
  const runs = new WeakMap<Element, number>();
  const count = (el: Element, from: number, to: number, ms: number, fmt: (n: number) => string) => {
    const t0 = performance.now(), run = (runs.get(el) ?? 0) + 1;
    runs.set(el, run);
    const step = (t: number) => {
      if (runs.get(el) !== run) return; // a newer tick on the same element took over
      const p = Math.min(1, (t - t0) / ms), v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      el.textContent = fmt(v);
      if (p < 1) rafs.add(requestAnimationFrame(step));
    };
    rafs.add(requestAnimationFrame(step));
  };

  const settle = (r: HTMLElement) => {
    r.getAnimations().forEach((a) => a.cancel());
    r.classList.remove('leaving');
    for (const k of ['position', 'top', 'left', 'right', 'z-index']) r.style.removeProperty(k);
  };

  function apply(f: string) {
    const match = (r: HTMLElement) => f === 'all' || r.dataset.t === f;

    // 1. Rows still fading out from a previous click are finished off (they are out of flow already).
    rows.forEach((r) => { if (r.classList.contains('leaving')) { settle(r); r.classList.add('hide'); } });

    // 2. First: where everything is now, mid-animation included.
    const lr = list!.getBoundingClientRect();
    const first = new Map<HTMLElement, number>();
    rows.forEach((r) => { if (!r.classList.contains('hide')) first.set(r, r.getBoundingClientRect().top); });
    const cTop = shown?.getBoundingClientRect().top ?? 0;
    rows.forEach((r) => r.getAnimations().forEach((a) => a.cancel()));

    const leaving = rows.filter((r) => first.has(r) && !match(r));
    const entering = rows.filter((r) => !first.has(r) && match(r));
    const staying = rows.filter((r) => first.has(r) && match(r));

    // 3. Leaving rows come out of flow where they stood, so the rest can close up underneath them.
    if (canAnimate) {
      leaving.forEach((r) => {
        r.classList.add('leaving');
        r.style.position = 'absolute'; r.style.left = '0'; r.style.right = '0';
        r.style.top = `${first.get(r)! - lr.top - list!.clientTop}px`; r.style.zIndex = '0';
      });
    } else leaving.forEach((r) => r.classList.add('hide'));
    entering.forEach((r) => r.classList.remove('hide'));

    // 4. Last + invert + play.
    if (canAnimate) {
      staying.forEach((r) => {
        const dy = first.get(r)! - r.getBoundingClientRect().top;
        if (Math.abs(dy) > 0.5) r.animate([{ transform: `translate3d(0,${dy}px,0)` }, { transform: 'none' }], { duration: 560, easing: EASE });
      });
      entering.forEach((r, k) => {
        r.animate(
          [{ opacity: 0, transform: 'translate3d(0,16px,0)' }, { opacity: 1, transform: 'none' }],
          { duration: 480, delay: 90 + Math.min(k, 8) * 40, easing: EASE, fill: 'backwards' },
        );
      });
      leaving.forEach((r) => {
        const a = r.animate(
          [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(-18px,0,0)' }],
          { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' },
        );
        a.onfinish = () => { if (r.classList.contains('leaving')) { settle(r); r.classList.add('hide'); } };
      });
      if (shown) {
        const dy = cTop - shown.getBoundingClientRect().top;
        if (Math.abs(dy) > 0.5) shown.animate([{ transform: `translate3d(0,${dy}px,0)` }, { transform: 'none' }], { duration: 560, easing: EASE });
      }
    }

    const n = rows.filter(match).length;
    if (shown) count(shown, current, n, 420, label);
    if (live) live.textContent = label(n);
    current = n;
  }

  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.filter');
    if (!b || b.getAttribute('aria-pressed') === 'true') return;
    buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply(b.dataset.f ?? 'all');
  };
  bar.addEventListener('click', onClick);

  // Filter counts tick up from zero the first time the bar is on screen.
  const spans = buttons.map((b) => $('span', b)).filter(Boolean) as HTMLElement[];
  const ends = spans.map((s) => Number(s.textContent) || 0);
  let counted = false;
  const offVis = onVisible(bar, (v) => {
    if (!v || counted) return;
    counted = true;
    spans.forEach((s, i) => count(s, 0, ends[i], 900 + i * 120, String));
  }, 0.5);

  return () => {
    bar.removeEventListener('click', onClick);
    offVis();
    rafs.forEach((id) => cancelAnimationFrame(id));
    rows.forEach((r) => { if (r.classList.contains('leaving')) { settle(r); r.classList.add('hide'); } });
  };
}
