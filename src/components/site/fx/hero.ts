/** Hero: soft-light portrait reveal, 3D depth on the name and the orbit layer, fitted name size, local clock, orbit loop paused off screen. */
import { $, $$, fine as isFine, reduced as isReduced, onVisible } from './util';

export default function hero(root: HTMLElement) {
  const stage = $('.stage', root), back = $('.name', root), front = $('.name.front', root), soft = $('.soft', root);
  const measure = $('#measure', root), clock = $('#clock', root), orbit = $('.hm', root), orbitPar = $('.hm-par', root);
  if (!stage || !back || !front || !soft) return;
  const softImg = $('img', soft)!;
  const fine = isFine(), reduced = isReduced();
  const k = (base: number, dt: number) => 1 - Math.pow(1 - base, dt / 16.7);
  const offs: (() => void)[] = [];

  let W = 0, H = 0, D = 0;
  const size = () => {
    W = stage.offsetWidth; H = stage.offsetHeight; D = Math.round(W * 0.62);
    soft.style.width = soft.style.height = D + 'px'; softImg.style.width = W + 'px'; softImg.style.height = H + 'px';
  };
  const ro = new ResizeObserver(size); ro.observe(stage); size(); offs.push(() => ro.disconnect());

  let tx = 0, ty = 0, x = 0, y = 0, nx = 0, ny = 0, tnx = 0, tny = 0, raf = 0, last = 0, ready = reduced;
  const render = () => {
    back.style.transform = `translate3d(${nx * -18}px, ${ny * -10}px, 0)`; front.style.transform = back.style.transform;
    stage.style.transform = `translateX(-50%) translate3d(${nx * 8}px, ${ny * 5}px, 0)`;
    // The ground plane is the deepest layer: it drifts furthest against the pointer.
    if (orbitPar) orbitPar.style.transform = `translate3d(${nx * -26}px, ${ny * -14}px, 0)`;
    const R = D / 2; soft.style.transform = `translate3d(${x - R}px, ${y - R}px, 0)`; softImg.style.transform = `translate3d(${R - x}px, ${R - y}px, 0)`;
  };
  const tick = (t: number) => {
    const dt = last ? Math.min(t - last, 50) : 16.7; last = t;
    x += (tx - x) * k(0.1, dt); y += (ty - y) * k(0.1, dt); nx += (tnx - nx) * k(0.07, dt); ny += (tny - ny) * k(0.07, dt);
    render();
    if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3 || Math.abs(tnx - nx) + Math.abs(tny - ny) > 0.002) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; }
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const local = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const setOn = (on: boolean) => { soft.classList.toggle('on', on); kick(); };
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void, opts?: AddEventListenerOptions) => {
    el.addEventListener(ev, fn as EventListener, opts); offs.push(() => el.removeEventListener(ev, fn as EventListener));
  };

  if (fine && !reduced) {
    on(root, 'pointermove', (e) => { const r = root.getBoundingClientRect(); tnx = (e.clientX - r.left) / r.width * 2 - 1; tny = (e.clientY - r.top) / r.height * 2 - 1; kick(); }, { passive: true });
    on(root, 'pointerleave', () => { tnx = tny = 0; kick(); });
    on(stage, 'pointerenter', (e) => { if (!ready) return; const [px, py] = local(e); x = tx = px; y = ty = py; setOn(true); });
    on(stage, 'pointermove', (e) => { if (!ready) return; [tx, ty] = local(e); setOn(true); kick(); }, { passive: true });
    on(stage, 'pointerleave', () => setOn(false));
  }
  let tapTimer = 0;
  if (!fine) on(stage, 'pointerdown', (e) => { [tx, ty] = local(e); x = tx; y = ty; setOn(true); clearTimeout(tapTimer); tapTimer = window.setTimeout(() => setOn(false), 1600); });
  stage.style.touchAction = 'pan-y';
  // The orbit loop runs only while the hero is on screen (the class goes on .hm, not #hero, so the entrance never pauses).
  if (orbit) offs.push(onVisible(root, (v) => orbit.classList.toggle('paused', !v)));

  const demo = () => {
    if (reduced) return;
    const st = performance.now(), dur = 1700; x = tx = 0; y = ty = H * 0.3; setOn(true);
    const step = (t: number) => {
      const p = Math.min((t - st) / dur, 1), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      tx = W * e; ty = H * (0.3 + 0.08 * Math.sin(p * Math.PI)); kick();
      if (p < 1) requestAnimationFrame(step); else { tx = W * 0.5; setOn(false); }
    };
    requestAnimationFrame(step);
  };

  const fitName = () => {
    const w100 = measure?.getBoundingClientRect().width || 1, vw = root.clientWidth, vh = root.clientHeight;
    const px = Math.max(40, Math.min((100 * (vw * (vw < 768 ? 0.9 : 0.86))) / w100, (vh * 0.42) / 1.8, 300));
    $$('.name', root).forEach((n) => { n.style.fontSize = px + 'px'; });
  };
  document.fonts.ready.then(fitName, fitName); fitName();
  addEventListener('resize', fitName); offs.push(() => removeEventListener('resize', fitName));
  const dt = window.setTimeout(() => { ready = true; demo(); }, reduced ? 0 : 1500); offs.push(() => clearTimeout(dt));

  if (clock) {
    const tf = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit' });
    const tc = () => { clock.textContent = tf.format(new Date()); }; tc();
    const ci = window.setInterval(tc, 30000); offs.push(() => clearInterval(ci));
  }
  return () => { cancelAnimationFrame(raf); offs.forEach((f) => f()); };
}
