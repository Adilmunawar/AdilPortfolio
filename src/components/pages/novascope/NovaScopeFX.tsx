'use client';
/**
 * Behaviour for /work/novascope (renders nothing). Ported from the inline script in
 * design/hero-concepts/case-novascope.html and scoped to .xn-page: reveals, the 10 m / 1 m compare slider,
 * the ten-band cube, the mining viewer, the Reko Diq years timeline, the outcome sliders and the one
 * rAF-throttled scroll engine that drives the three pinned scenes (transform and opacity only).
 * The markup (layers, mine images, chart bars, timeline frames, outcome cards) is server-rendered.
 * Motion pass: staggered reveals (.xn-stg, .xn-tiles, eyebrows, chart), the delivery rail that runs only while
 * on screen, and one-shot tweens for small screens, where the scroll engine is off: the hero sweep, a 10 m to
 * 1 m wipe on the compare tile, a play through the Reko Diq years and a peek on each outcome slider.
 */
import { useEffect } from 'react';
import { A, LAYERS, MINES, SCENES, YEARS, mineHud, yearLabel, type MineView, type SceneKey } from './data';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function NovaScopeFX() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.xn-page');
    if (!root) return;
    const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s);
    const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
    const cleanups: (() => void)[] = [];
    const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn);
      cleanups.push(() => el.removeEventListener(type, fn));
    };
    const onWin = (type: 'scroll' | 'resize', fn: () => void, passive = false) => {
      addEventListener(type, fn, passive ? { passive: true } : undefined);
      cleanups.push(() => removeEventListener(type, fn));
    };
    const reduced = false; // ambient motion for every visitor, see fx/util.ts
    const small = () => innerWidth <= 900;
    const hasIO = 'IntersectionObserver' in window;
    /** rAF tween; `step` returns false to stop early (the visitor took over). */
    const tween = (ms: number, step: (t: number) => boolean | void, done?: () => void) => {
      let raf = 0;
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        if (step(t) === false) return;
        if (t < 1) raf = requestAnimationFrame(tick); else done?.();
      };
      raf = requestAnimationFrame(tick);
      cleanups.push(() => cancelAnimationFrame(raf));
    };
    /** Runs `fn` once when `el` scrolls into view. With `skipIfShown`, an element already on screen at load is left as is. */
    const whenSeen = (el: Element | null, fn: () => void, opts: IntersectionObserverInit = {}, skipIfShown = false) => {
      if (!el || !hasIO) return;
      let first = true;
      const io = new IntersectionObserver((es) => {
        const e = es[es.length - 1];
        if (e.isIntersecting) { io.disconnect(); if (!(first && skipIfShown)) fn(); }
        first = false;
      }, opts);
      io.observe(el);
      cleanups.push(() => io.disconnect());
    };

    /* ---------------- reveals ---------------- */
    const revealables = $$('.xn-rv, .xn-h1, .xn-h2, .xn-eyebrow, .xn-stg, .xn-tiles, #xn-chart');
    if (hasIO) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('xn-in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -12% 0px' });
      revealables.forEach((el) => io.observe(el));
      // Safety net: a hidden tab or a missed observer never leaves content invisible.
      const late = window.setTimeout(() => revealables.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add('xn-in'); }), 2500);
      cleanups.push(() => { io.disconnect(); clearTimeout(late); });
    } else {
      revealables.forEach((el) => el.classList.add('xn-in'));
    }

    /* ---------------- 2. compare ---------------- */
    let scene: SceneKey = 'city', base: 'orig' | 'bicubic' = 'orig', cf = 0.5, manual = false;
    const cmp = $('#xn-cmp'), cWin = $('#xn-cmp-win'), cTop = $<HTMLImageElement>('#xn-cmp-top'), cBase = $<HTMLImageElement>('#xn-cmp-base'), cH = $('#xn-cmp-h');
    const setCmp = (f: number) => {
      if (!cmp || !cWin || !cTop || !cH) return;
      cf = clamp(f, 0, 1);
      cWin.style.transform = `translate3d(${cf * 100}%,0,0)`;
      cTop.style.transform = `translate3d(${-cf * 100}%,0,0)`;
      cH.style.transform = `translate3d(${cf * 100}%,0,0)`;
      cmp.setAttribute('aria-valuenow', String(Math.round(cf * 100)));
    };
    const sceneBtns = $$<HTMLButtonElement>('[data-scene]'), baseBtns = $$<HTMLButtonElement>('[data-base]');
    const loadScene = () => {
      const s = SCENES[scene], b = scene !== 'city' && base === 'bicubic' ? 'orig' : base;
      if (cBase) cBase.src = `${A}${s[b]}.webp`;
      if (cTop) cTop.src = `${A}${s.top}.webp`;
      const cap = $('#xn-c-cap'); if (cap) cap.textContent = s.cap;
      const tl = $('#xn-cmp-tl'); if (tl) tl.textContent = b === 'bicubic' ? 'Conventional 1 m resampling' : 'Original 10 m';
      $$<HTMLButtonElement>('[data-base="bicubic"]').forEach((x) => { x.disabled = scene !== 'city'; x.style.opacity = scene !== 'city' ? '.45' : '1'; });
    };
    sceneBtns.forEach((b) => on(b, 'click', () => {
      scene = (b.dataset.scene as SceneKey) ?? 'city';
      sceneBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      loadScene();
    }));
    baseBtns.forEach((b) => on(b, 'click', () => {
      if (b.disabled) return;
      base = b.dataset.base === 'bicubic' ? 'bicubic' : 'orig';
      baseBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      loadScene();
    }));
    if (cmp) {
      const dragTo = (e: PointerEvent) => { const r = cmp.getBoundingClientRect(); setCmp((e.clientX - r.left) / r.width); };
      on(cmp, 'pointerdown', (e) => { manual = true; cmp.setPointerCapture(e.pointerId); dragTo(e); });
      on(cmp, 'pointermove', (e) => { if (cmp.hasPointerCapture(e.pointerId)) dragTo(e); });
      on(cmp, 'keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { manual = true; setCmp(cf + (e.key === 'ArrowRight' ? 0.05 : -0.05)); e.preventDefault(); }
      });
    }
    setCmp(0.5);

    /* ---------------- small screens: hero sweep and a 10 m to 1 m wipe, once each ---------------- */
    if (small()) {
      const hv = $('#xn-hero-v');
      whenSeen(hv, () => hv?.classList.add('xn-go'), {}, true);
      if (cmp) {
        const io0: IntersectionObserver | null = hasIO ? new IntersectionObserver((es) => {
          io0?.disconnect();
          if (es[es.length - 1].isIntersecting) return; // already on screen: leave it in the middle
          // Start on the 10 m side, then wipe the 1 m product across and settle in the middle.
          setCmp(0.96);
          whenSeen(cmp, () => tween(1500, (t) => {
            if (manual) return false;
            setCmp(0.96 - easeIO(t) * 0.92);
          }, () => tween(800, (t) => {
            if (manual) return false;
            setCmp(0.04 + ease(t) * 0.46);
          })), { threshold: 0.45 });
        }) : null;
        io0?.observe(cmp);
        cleanups.push(() => io0?.disconnect());
      }
    }

    /* ---------------- 3. cube ---------------- */
    const stack = $('#xn-stack'), layers = $$('#xn-stack .xn-layer');
    const roK = $('#xn-ro-k'), roP = $('#xn-ro-p');
    let activeLayer = -1;
    const renderCube = (p: number) => {
      if (!stack) return;
      // 0 to .35: tilt from top-down to isometric; .2 to .6: explode; .55 to 1: walk through the layers.
      const tilt = clamp(p / 0.35, 0, 1), ex = clamp((p - 0.2) / 0.4, 0, 1), walk = clamp((p - 0.55) / 0.45, 0, 0.999);
      stack.style.transform = `rotateX(${ease(tilt) * 58}deg) rotateZ(${-ease(tilt) * 36}deg) translate3d(0, ${-ease(ex) * 30}px, 0)`;
      const cur = p >= 0.55 ? Math.floor(walk * LAYERS.length) : -1;
      layers.forEach((l, i) => {
        const lift = i === cur ? 26 : 0;
        l.style.transform = `translate3d(0,0,${ease(ex) * i * 54 + lift}px)`;
        l.style.opacity = cur >= 0 && i > cur ? '.18' : '1';
        const lb = l.querySelector<HTMLElement>('.xn-lb');
        if (lb) lb.style.opacity = ex > 0.6 ? (cur < 0 || i === cur ? '1' : '.35') : '0';
        l.classList.toggle('xn-on', i === cur);
      });
      const show = cur >= 0 ? cur : ex > 0.6 ? LAYERS.length - 1 : 0;
      if (show !== activeLayer) {
        activeLayer = show;
        if (roK) roK.textContent = LAYERS[show][1];
        if (roP) roP.textContent = LAYERS[show][3];
      }
    };

    /* ---------------- 4. mining ---------------- */
    const sites = $$<HTMLButtonElement>('#xn-sites .xn-site'), scan = $('#xn-scan');
    const mineImgs = $$<HTMLImageElement>('#xn-viewer img[data-mine]');
    const hud1 = $('#xn-v-hud1'), hud2 = $('#xn-v-hud2');
    let mine = 0, view: MineView = 'tci';
    const setHud = (el: HTMLElement | null, a: string, b: string) => {
      if (!el) return;
      el.replaceChildren(document.createTextNode(a), document.createElement('br'), Object.assign(document.createElement('b'), { textContent: b }));
    };
    const showMine = (animate: boolean) => {
      mineImgs.forEach((im) => im.classList.toggle('xn-on', im.dataset.mine === String(mine) && im.dataset.v === view));
      const h = mineHud(mine, view);
      setHud(hud1, h.l1, h.l2);
      setHud(hud2, h.r1, h.r2);
      if (animate && !reduced && scan) { scan.classList.remove('xn-go'); void scan.offsetWidth; scan.classList.add('xn-go'); }
    };
    sites.forEach((b, i) => on(b, 'click', () => {
      mine = i;
      sites.forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      showMine(true);
    }));
    const viewBtns = $$<HTMLButtonElement>('[data-view]');
    viewBtns.forEach((b) => on(b, 'click', () => {
      view = b.dataset.view === 'swir' ? 'swir' : 'tci';
      viewBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      showMine(true);
    }));
    showMine(true);

    /* ---------------- 5. years ---------------- */
    const tci = $$<HTMLImageElement>('#xn-tl img[data-set="tci"]'), chg = $$<HTMLImageElement>('#xn-tl img[data-set="chg"]');
    const bars = $$<SVGRectElement>('#xn-chart rect');
    const yr = $('#xn-yr'), yrHa = $('#xn-yr-ha'), range = $<HTMLInputElement>('#xn-yr-range'), mask = $('#xn-yr-mask');
    let maskOn = false, yt = 0;
    const renderYears = (t: number) => {
      yt = clamp(t, 0, 9);
      const i = Math.floor(yt), a = yt - i, set = maskOn ? chg : tci;
      (maskOn ? tci : chg).forEach((im) => { im.style.display = 'none'; });
      set.forEach((im, j) => {
        im.style.display = '';
        im.style.opacity = String(j === i ? 1 : j === i + 1 ? a : 0);
        im.style.zIndex = j === i + 1 ? '2' : '1';
      });
      const k = Math.round(yt), [y, h] = YEARS[k];
      if (yr) yr.textContent = String(y);
      if (yrHa) yrHa.textContent = yearLabel(h);
      bars.forEach((r, j) => r.setAttribute('fill', j === k ? '#1F5EFF' : j < k ? '#0B2A7A' : '#E2E7EF'));
      if (range) range.value = yt.toFixed(2);
    };
    let yearsTouched = false;
    if (range) on(range, 'input', () => { yearsTouched = true; renderYears(+range.value); });
    if (mask) on(mask, 'click', () => { maskOn = !maskOn; mask.setAttribute('aria-checked', String(maskOn)); renderYears(yt); });
    renderYears(0);
    // Small screens: play once through the nine years when the frame comes into view, after the frames decode.
    if (small()) {
      whenSeen($('#xn-tl'), () => {
        const ready = Promise.all(tci.map((im) => (im.decode ? im.decode().catch(() => undefined) : undefined)));
        const timeout = new Promise((r) => setTimeout(r, 2500));
        let alive = true;
        cleanups.push(() => { alive = false; });
        Promise.race([ready, timeout]).then(() => {
          if (!alive || yearsTouched) return;
          tween(5600, (t) => {
            if (yearsTouched || !small()) return false;
            renderYears(easeIO(t) * 9);
          });
        });
      }, { threshold: 0.5 });
    }

    /* ---------------- 6. outcomes ---------------- */
    $$('[data-mini]').forEach((m) => {
      const w = m.querySelector<HTMLElement>('.xn-win'), im = w?.querySelector<HTMLElement>('img'), ln = m.querySelector<HTMLElement>('.xn-line'), inp = m.querySelector<HTMLInputElement>('input');
      if (!w || !im || !ln || !inp) return;
      const set = (f: number) => {
        w.style.transform = `translate3d(${f * 100}%,0,0)`;
        im.style.transform = `translate3d(${-f * 100}%,0,0)`;
        ln.style.transform = `translate3d(${f * 100}%,0,0)`;
      };
      let touched = false;
      on(inp, 'input', () => { touched = true; set(+inp.value / 100); });
      set(+inp.value / 100);
      // A short peek either side the first time the card is seen shows the image is a two-date comparison.
      whenSeen(m, () => {
        const t0 = window.setTimeout(() => tween(1700, (t) => {
          if (touched) return false;
          set(0.5 - 0.2 * Math.sin(easeIO(t) * Math.PI * 2));
        }), 350);
        cleanups.push(() => clearTimeout(t0));
      }, { threshold: 0.6 });
    });

    /* ---------------- 7. delivery rail: runs only while on screen ---------------- */
    const deliver = $('#xn-deliver');
    if (deliver && hasIO) {
      const dio = new IntersectionObserver((es) => es.forEach((e) => deliver.classList.toggle('xn-run', e.isIntersecting)));
      dio.observe(deliver);
      cleanups.push(() => dio.disconnect());
    }

    /* ---------------- scroll engine: one rAF-throttled handler drives every pinned scene ---------------- */
    const bar = $('#xn-bar');
    const pins = { compare: $('#xn-compare'), cube: $('#xn-cube'), years: $('#xn-years') };
    type PinKey = keyof typeof pins;
    const geo: Partial<Record<PinKey, { top: number; h: number }>> = {};
    let ticking = false, raf = 0;
    const measure = () => {
      (Object.keys(pins) as PinKey[]).forEach((k) => {
        const el = pins[k];
        if (el) geo[k] = { top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight };
      });
    };
    const prog = (k: PinKey) => {
      const g = geo[k];
      if (!g) return 0;
      return clamp((scrollY - g.top) / Math.max(1, g.h - innerHeight), 0, 1);
    };
    const frame = () => {
      ticking = false;
      const doc = document.documentElement;
      if (bar) bar.style.transform = `scaleX(${scrollY / Math.max(1, doc.scrollHeight - innerHeight)})`;
      if (reduced || small()) return;
      if (!manual) { const p = prog('compare'); setCmp(0.08 + clamp((p - 0.1) / 0.7, 0, 1) * 0.84); }
      renderCube(prog('cube'));
      renderYears(prog('years') * 9);
    };
    // A fresh scroll after a manual drag hands the compare slider back to scroll.
    let lastY = scrollY;
    onWin('scroll', () => {
      if (Math.abs(scrollY - lastY) > innerHeight * 0.5) { manual = false; lastY = scrollY; }
      if (!ticking) { ticking = true; raf = requestAnimationFrame(frame); }
    }, true);
    const remeasure = () => { measure(); frame(); };
    onWin('resize', remeasure);
    // Late layout shifts (images, fonts, client-side navigation) move the pins: re-measure when the page resizes.
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => remeasure());
      ro.observe(root);
      cleanups.push(() => ro.disconnect());
    }
    let alive = true;
    document.fonts?.ready.then(() => { if (alive) remeasure(); });
    cleanups.push(() => { alive = false; cancelAnimationFrame(raf); });
    measure();
    if (reduced || small()) renderCube(1); else frame();

    return () => cleanups.forEach((c) => c());
  }, []);
  return null;
}
