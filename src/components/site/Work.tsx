/* eslint-disable @next/next/no-img-element -- layered, absolutely positioned panel art; every <img> carries width/height so nothing shifts */
/**
 * Selected work (#work): stacked case panels, server-rendered from src/content/work.ts.
 * Behaviour (stack depth, crop tabs, gallery rail, drag-to-reveal) lives in ./fx/work.ts, loaded by SiteFX.
 */
import type { CSSProperties, ReactNode } from 'react';
import {
  work, cropLayers, cropDefault, cropLegend, reveal, galleries, records, serviceLines, deliveredFor,
  type WorkItem, type ServiceIcon,
} from '@/content/work';

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>
);

const Hud = () => (
  <svg className="sw-ov" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
    <g fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
      <path d="M16 40V16h24M384 40V16h-24M16 260v24h24M384 260v24h-24" />
    </g>
  </svg>
);

const ICON: Record<ServiceIcon, ReactNode> = {
  ml: <><path d="M3 17l5-6 4 4 7-9" /><circle cx="19" cy="6" r="2" /></>,
  rag: <><path d="M4 5h11v8H8l-4 3z" /><path d="M15 9h5v8l-3-2h-6v-2" /></>,
  prod: <><rect x="3" y="4" width="18" height="14" rx="2" /><path d="M3 8h18M8 21h8" /></>,
  data: <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6" /></>,
  mob: <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>,
  ops: <path d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 18 18z" />,
  sec: <><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>,
  perf: <><path d="M4 18a8 8 0 1 1 16 0" /><path d="M12 18l4-6" /></>,
};

const css = (v: Record<string, string | number>) => v as CSSProperties;

function Crops() {
  return (
    <div className="sw-media sw-crops" data-l={cropDefault}>
      {cropLayers.map((l) => (
        <img key={l.key} className="cl" data-k={l.key} src={l.img.src} width={l.img.w} height={l.img.h} alt={l.img.alt} loading="lazy" decoding="async" />
      ))}
      <span className="sw-realcap">Illustrative sample · hand-labelled</span>
      <div className="cl-tabs" role="group" aria-label="Map layer">
        {cropLayers.map((l) => (
          <button key={l.key} type="button" data-k={l.key} aria-pressed={l.key === cropDefault}>{l.tab}</button>
        ))}
      </div>
      <ul className="cl-leg mono">
        {cropLegend.map((c) => (
          <li key={c.name} style={css({ '--c': c.color })}><i />{c.name}<b>{c.acres.toFixed(1)} ac</b></li>
        ))}
      </ul>
    </div>
  );
}

function Reveal() {
  return (
    <div className="sw-media sw-reveal" style={css({ '--x': '50%' })}>
      <img src={reveal.base.src} width={reveal.base.w} height={reveal.base.h} alt={reveal.base.alt} loading="lazy" decoding="async" />
      <img className="sw-rv-top" src={reveal.top.src} width={reveal.top.w} height={reveal.top.h} alt={reveal.top.alt} loading="lazy" decoding="async" />
      <i className="sw-rv-bar" />
      <span className="sw-realcap">{reveal.caption}</span>
      <span className="sw-rv-lab l">Imagery</span>
      <span className="sw-rv-lab r">Parcels</span>
    </div>
  );
}

function Gallery({ id }: { id: 'qgis' | 'lamis' }) {
  const g = galleries[id];
  return (
    <div className={`sw-media sw-gal${g.dark ? ' dk' : ''}`} data-g={id}>
      {g.chips.length > 0 && <div className="gl-chips mono">{g.chips.map((c) => <span key={c}>{c}</span>)}</div>}
      <div className="gl-stage">
        {g.shots.map((s, i) => (
          <figure key={s.src} className={`gl-shot${i ? '' : ' on'}`}>
            <div className="gl-bar"><i /><i /><i /><span>{s.label}</span></div>
            <div className="gl-img"><img src={s.src} width={s.w} height={s.h} alt={s.alt} loading="lazy" decoding="async" /></div>
          </figure>
        ))}
      </div>
      {g.shots.length > 1 && (
        <div className="gl-rail" role="group" aria-label="Screens">
          {g.shots.map((s, i) => (
            <button key={s.src} type="button" className="gl-th" data-i={i} aria-pressed={i === 0} aria-label={s.label}>
              <img src={s.src} width={s.w} height={s.h} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
      <span className="sw-realcap">{g.caption}</span>
    </div>
  );
}

function Records() {
  const bg = records.background;
  return (
    <div className="sw-media sw-records">
      <img className="rc-bg" src={bg.src} width={bg.w} height={bg.h} alt="" loading="lazy" decoding="async" />
      <div className="rc-card rc-look">
        <div className="rc-h"><span className="rc-dot" /><b>Land record</b><span className="mono">lookup</span></div>
        <div className="rc-q mono">
          {records.lookupPath.map((p, i) => (
            <span key={p}>{p}{i < records.lookupPath.length - 1 && <> <i>›</i> </>}</span>
          ))}
        </div>
        {records.rows.map((w, i) => (
          <div key={i} className={`rc-row${i === 1 ? ' on' : ''}`}>
            <span className="rc-k" /><span className="rc-v" style={css({ '--w': `${w}%` })} /><span className="rc-s mono">{i === 1 ? 'Opened' : 'Indexed'}</span>
          </div>
        ))}
      </div>
      <div className="rc-card rc-perf">
        <div className="rc-h"><b>Response time</b><span className="mono">illustrative</span></div>
        <div className="rc-bar b"><span>Before</span><i /></div>
        <div className="rc-bar a"><span>After</span><i /></div>
        <div className="rc-h2 mono">Server load</div>
        <svg viewBox="0 0 200 46" className="rc-spark" aria-hidden="true"><path d="M0 8 L28 12 L52 6 L78 18 L104 24 L128 30 L156 34 L182 36 L200 37" fill="none" stroke="#7FA4FF" strokeWidth="2" /></svg>
      </div>
      <div className="rc-card rc-up">
        <div className="rc-h"><span className="rc-pulse" /><b>Pulse</b><span className="mono">bulk upload</span></div>
        {records.files.map((f, i) => (
          <div key={f} className="rc-file"><span className="mono">{f}</span><span className="rc-prog"><i style={css({ '--d': `${i * 0.9}s` })} /></span></div>
        ))}
      </div>
      <span className="sw-realcap">{records.caption}</span>
    </div>
  );
}

function Clients() {
  return (
    <div className="sw-media sw-clients">
      <div className="cw-head"><span className="mono">Services we provide</span><span className="mono">{serviceLines.length} service lines · end to end</span></div>
      <div className="cw-grid">
        {serviceLines.map((s, i) => (
          <div key={s.icon} className="cw" style={css({ '--i': i })}>
            <svg className="cw-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICON[s.icon]}</svg>
            <b>{s.title}</b><span>{s.text}</span>
          </div>
        ))}
      </div>
      <div className="cw-for"><span className="mono">Delivered for</span>{deliveredFor.map((c) => <span key={c} className="cw-chip">{c}</span>)}</div>
    </div>
  );
}

function Media({ p, live }: { p: WorkItem; live?: string }) {
  const m = p.media;
  switch (m.kind) {
    case 'crops': return <Crops />;
    case 'reveal': return <Reveal />;
    case 'gallery': return <Gallery id={m.gallery} />;
    case 'records': return <Records />;
    case 'clients': return <Clients />;
    case 'photo':
      return (
        <div className="sw-media">
          <img src={m.img.src} width={m.img.w} height={m.img.h} alt={m.img.alt} loading="lazy" decoding="async" />
          {m.overlay === 'hud' && <Hud />}
          {live && <span className="sw-chip live">{live}</span>}
        </div>
      );
  }
}

function Panel({ p, i }: { p: WorkItem; i: number }) {
  const ext = !!p.href && /^https?:/.test(p.href);
  const live = p.media.kind === 'photo' ? p.media.liveChip : undefined;
  return (
    <article className="sw-panel" style={css({ '--i': i })}>
      <Media p={p} live={live} />
      <div className="sw-txt">
        <div>
          <div className="sw-meta mono"><span><b>0{i + 1}</b> · {p.org}</span><span>{p.status}</span></div>
          <h3>{p.title}</h3>
          <p className="sw-out">{p.outcome}</p>
        </div>
        <div className="sw-foot">
          <div className="sw-tags">{p.tags.map((t) => <span key={t} className="sw-tag">{t}</span>)}</div>
          {p.href ? (
            <a className="sw-go" href={p.href} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {ext ? 'View on GitHub' : 'Read the case study'} <Arrow />
            </a>
          ) : (
            <span className="sw-go">Case study soon</span>
          )}
        </div>
      </div>
      <div className="sw-dim" />
    </article>
  );
}

export default function Work() {
  const items = work.filter((w) => w.published);
  return (
    <section className="sec work" id="work">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">04</span>
          <div className="sec-label mono"><span className="n">04</span><span>Selected work</span></div>
          <h2 className="h2 lines">
            <span className="ln"><span>Systems in</span></span>
            <span className="ln"><span>production,</span></span>
            <span className="ln"><span><em>not slides.</em></span></span>
          </h2>
          <p className="sec-lede rise d2">Earth observation models in production, agentic tools for GIS, and the government and enterprise platforms that put them in front of people. Each one led end to end, from the first data decision to delivery.</p>
        </div>
      </div>
      <div className="wrap">
        <div className="sw-stack" id="sw-stack" aria-label="Selected work">
          {items.map((p, i) => <Panel key={p.slug} p={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}
