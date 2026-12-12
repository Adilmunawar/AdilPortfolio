import { asset } from '@/lib/asset';
/* eslint-disable @next/next/no-img-element -- images swapped or moved by NovaScopeFX stay plain <img>. */
import type { CSSProperties } from 'react';
import Image from 'next/image';
import { A, LAYERS, MINES, MINE_VIEWS, MAX_HA, OUT, YEARS, mineAlt, mineHud } from './data';

const THAR_SIZES = '(min-width: 900px) 25vw, 50vw';
const TRIP_SIZES = '(min-width: 900px) 20vw, 33vw';
const hud0 = mineHud(0, 'tci');

/** /work/novascope markup, ported from design/hero-concepts/case-novascope.html. Server component; behaviour lives in NovaScopeFX. */
export default function NovaScopeMarkup() {
  return (
    <>
      <div className="xn-bar" id="xn-bar" aria-hidden="true"></div>
      <header className="xn-top">
        <div className="xn-l"><a className="xn-brand" href="/"><i></i>Adil Munawar</a><span className="xn-crumb xn-mono">Case study / NovaScope</span></div>
        <div className="xn-r"><a className="xn-btn xn-btn-ghost xn-hide-s" href="/#work">All work</a><a className="xn-btn xn-btn-ghost" href="#xn-mining">Mining</a><a className="xn-btn xn-btn-primary" href="https://novascope.uk" target="_blank" rel="noopener">novascope.uk</a></div>
      </header>

      <main>
      {/* ===================== 1. Title ===================== */}
      <section className="xn-title" aria-labelledby="xn-t-h">
        <div className="xn-copy">
          <div className="xn-eyebrow xn-mono"><span>Case study</span><span className="xn-n">NovaScope · AOS Tech</span></div>
          <h1 className="xn-h1" id="xn-t-h"><span className="xn-ln"><span>Reading the</span></span><span className="xn-ln"><span>ground at</span></span><span className="xn-ln"><span><em>one metre.</em></span></span></h1>
          <p className="xn-lede xn-rv">NovaScope is a super resolution imagery service. It turns multispectral archive scenes into analysis-ready 1 metre products across all ten bands, for any place on Earth and any date since 2017, so mining, agriculture and land-risk teams can see change at the scale where decisions are made.</p>
          <div className="xn-spec xn-mono xn-rv"><span>1 m resolution</span><span>10 spectral bands</span><span>Any date since 2017</span><span>ZAR-3 clear sky</span><span>HAH-5 all weather</span></div>
          <div className="xn-cta xn-rv"><a className="xn-btn xn-btn-primary" href="#xn-compare">See the difference
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a>
            <a className="xn-btn xn-btn-ghost" href="#xn-mining">Mining sites</a></div>
        </div>
        <div className="xn-visual" id="xn-hero-v" aria-label="Super Pit, Kalgoorlie, Australia, true colour at 1 metre, 20 November 2026">
          <Image src={asset('/p/novascope/mine-kalgoorlie-tci.webp')} alt="Super Pit gold mine, Kalgoorlie, Australia, in true colour on the 1 metre grid" width={720} height={666} priority sizes="(min-width: 900px) 50vw, 100vw" />
          <span className="xn-vcur" aria-hidden="true"></span>
          <span className="xn-corner xn-a"></span><span className="xn-corner xn-b"></span><span className="xn-corner xn-c"></span><span className="xn-corner xn-d"></span>
          <div className="xn-hud xn-tl">Super Pit, Kalgoorlie, Australia<br /><b>Gold · true colour</b></div>
          <div className="xn-hud xn-br">20 Nov 2026 · 4.7 km window<br /><b>1 m grid · 10 bands</b></div>
        </div>
        <div className="xn-scrollcue xn-mono">Scroll</div>
      </section>

      {/* ===================== 2. 10 m to 1 m ===================== */}
      <section className="xn-pin" id="xn-compare" aria-labelledby="xn-c-h">
        <div className="xn-stick"><div className="xn-wrap xn-scene-grid">
          <div>
            <div className="xn-eyebrow xn-mono"><span>01</span><span className="xn-n">Resolution</span></div>
            <h2 className="xn-h2" id="xn-c-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>From 10 m</span></span><span className="xn-ln"><span>to 1 m.</span></span></h2>
            <p className="xn-lede" style={{ marginTop: '22px' }}>The archive records every place every few days, but at 10 metres a road, a bench face or a field edge is a pixel or two wide. NovaScope rebuilds the same scene on a 1 metre grid while keeping the values on the source scale, so the output can be measured, not just looked at.</p>
            <div className="xn-controls">
              <div className="xn-seg" role="group" aria-label="Scene"><button type="button" data-scene="city" aria-pressed="true">City · true colour</button><button type="button" data-scene="ndre">Fields · red edge</button><button type="button" data-scene="ndvi">Fields · NDVI</button></div>
              <div className="xn-seg" role="group" aria-label="Compare against"><button type="button" data-base="orig" aria-pressed="true">Original 10 m</button><button type="button" data-base="bicubic">Conventional resampling</button></div>
            </div>
            <p className="xn-cap xn-mono" id="xn-c-cap">One archive date, 15 Mar 2025, one 600 m window over the business district of Egypt's New Administrative Capital. Scroll or drag to reveal the 1 m product.</p>
          </div>
          <div className="xn-cmp" id="xn-cmp" role="slider" tabIndex={0} aria-label="Comparison position" aria-valuemin={0} aria-valuemax={100} aria-valuenow={50}>
            <img className="xn-base" id="xn-cmp-base" src={asset('/p/novascope/city-10m.webp')} alt="Original 10 metre scene" loading="lazy" decoding="async" />
            <div className="xn-win" id="xn-cmp-win" style={{ transform: 'translate3d(50%,0,0)' }}><img id="xn-cmp-top" style={{ transform: 'translate3d(-50%,0,0)' }} src={asset('/p/novascope/city-1m.webp')} alt="The same scene at 1 metre" loading="lazy" decoding="async" /></div>
            <span className="xn-tag xn-l" id="xn-cmp-tl">Original 10 m</span><span className="xn-tag xn-r">NovaScope 1 m</span>
            <div className="xn-handle" id="xn-cmp-h" style={{ transform: 'translate3d(50%,0,0)' }}><span className="xn-knob" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg></span></div>
          </div>
        </div></div>
      </section>

      {/* ===================== 3. Ten bands, one cube ===================== */}
      <section className="xn-pin" id="xn-cube" aria-labelledby="xn-k-h">
        <div className="xn-stick">
          <div className="xn-cube-copy">
            <div className="xn-eyebrow xn-mono"><span>02</span><span className="xn-n">Spectral depth</span></div>
            <h2 className="xn-h2" id="xn-k-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Ten bands,</span></span><span className="xn-ln"><span>one cube.</span></span></h2>
            <p className="xn-lede" style={{ marginTop: '20px' }}>Every delivery carries the visible, red edge, near infrared and shortwave infrared bands on the same 1 m grid. One image becomes many instruments.</p>
            <div className="xn-readout" aria-live="polite"><div className="xn-k xn-mono" id="xn-ro-k">True colour</div><p id="xn-ro-p">What the eye sees: layout, roads, buildings and bare ground.</p></div>
          </div>
          <div className="xn-cube-stage" aria-hidden="true"><div className="xn-stack" id="xn-stack">
              {LAYERS.map(([k, name, sub], i) => (
                <div className="xn-layer" key={k} style={{ zIndex: i }}>
                  <img src={`${A}cube-${k}.webp`} alt="" loading="lazy" decoding="async" />
                  <span className="xn-lb">{name}<small>{sub}</small></span>
                </div>
              ))}
            </div></div>
          <p className="xn-cube-cap xn-cap xn-mono">One 1 m ten-band image of fields and a village in Sindh, Pakistan, 5 Feb 2023, read eight ways. Indices are calculated from the delivered bands.</p>
          <div className="xn-cube-grid xn-stg" id="xn-cube-grid">
            {LAYERS.map(([k, name, sub]) => (
              <figure key={k}><img src={`${A}cube-${k}.webp`} alt={`${name} view of fields and a village in Sindh`} loading="lazy" decoding="async" /><figcaption><b>{name}</b>{sub}</figcaption></figure>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 4. Mining ===================== */}
      <section className="xn-mining xn-ink" id="xn-mining" aria-labelledby="xn-m-h">
        <div className="xn-wrap">
          <div className="xn-head">
            <div>
              <div className="xn-eyebrow xn-mono"><span>03</span><span className="xn-n">Mining</span></div>
              <h2 className="xn-h2" id="xn-m-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Mining sites,</span></span><span className="xn-ln"><span>read in bands.</span></span></h2>
            </div>
            <p className="xn-lede xn-rv">Pits, benches, haul roads, waste dumps, leach pads and tailings all have distinct shapes and surface materials. True colour shows the layout. Shortwave infrared is where rock, disturbed soil, oxidised faces and wet ground separate, in ways the eye cannot see.</p>
          </div>
          <div className="xn-mine-ui">
            <div className="xn-sites xn-stg" id="xn-sites" role="group" aria-label="Mine site">
              {MINES.map(([k, name, , commodity], i) => (
                <button type="button" className="xn-site" key={k} aria-pressed={i === 0}><span className="xn-i">0{i + 1}</span><span className="xn-nm">{name}</span><span className="xn-cm">{commodity}</span></button>
              ))}
            </div>
            <div className="xn-rv xn-rv-late">
              <div className="xn-viewer" id="xn-viewer"><span className="xn-corner xn-a"></span><span className="xn-corner xn-b"></span><span className="xn-corner xn-c"></span><span className="xn-corner xn-d"></span>
                {MINES.flatMap(([k], i) => MINE_VIEWS.map((v) => (
                  <img key={k + v} data-mine={i} data-v={v} className={i === 0 && v === 'tci' ? 'xn-on' : undefined} src={`${A}mine-${k}-${v}.webp`} alt={mineAlt(i, v)} loading="lazy" decoding="async" />
                )))}
                <div className="xn-hud xn-tl" id="xn-v-hud1">{hud0.l1}<br /><b>{hud0.l2}</b></div><div className="xn-hud xn-br" id="xn-v-hud2">{hud0.r1}<br /><b>{hud0.r2}</b></div><div className="xn-scan" id="xn-scan"></div></div>
              <div className="xn-viewer-bar">
                <div className="xn-seg" role="group" aria-label="Band view"><button type="button" data-view="tci" aria-pressed="true">True colour</button><button type="button" data-view="swir">Shortwave infrared</button></div>
                <span className="xn-mono xn-muted" id="xn-v-note">Each window is about 4.7 km across, one clear late-2026 scene.</span>
              </div>
            </div>
          </div>

          <div className="xn-qa xn-stg" role="table" aria-label="Questions mining teams ask">
            <div className="xn-qa-head xn-mono" role="row"><span role="columnheader">Question</span><span role="columnheader">Bands or index</span><span role="columnheader">What you see</span></div>
            <div className="xn-qa-row" role="row"><span className="xn-q" role="cell">Has the pit or dump footprint grown?</span><span className="xn-b" role="cell">True colour, SWIR composite</span><span className="xn-s" role="cell">New benches, dumps and pads as fresh, bright disturbed surfaces against older ground.</span></div>
            <div className="xn-qa-row" role="row"><span className="xn-q" role="cell">How large is the water on a tailings facility?</span><span className="xn-b" role="cell">NDWI, MNDWI</span><span className="xn-s" role="cell">Positive values over open water, and changes in ponded extent between dates.</span></div>
            <div className="xn-qa-row" role="row"><span className="xn-q" role="cell">Is the tailings beach or dump surface wet or dry?</span><span className="xn-b" role="cell">NDMI, shortwave infrared</span><span className="xn-s" role="cell">Lower shortwave reflectance and a higher moisture index over wet surfaces.</span></div>
            <div className="xn-qa-row" role="row"><span className="xn-q" role="cell">Is vegetation around the lease changing?</span><span className="xn-b" role="cell">NDVI, red edge</span><span className="xn-s" role="cell">Loss or recovery along boundaries, drainage lines and rehabilitated areas.</span></div>
            <div className="xn-qa-row" role="row"><span className="xn-q" role="cell">Which surfaces differ in material?</span><span className="xn-b" role="cell">SWIR ratio and composite</span><span className="xn-s" role="cell">Broad separation of rock, soil and altered surfaces. Not mineral identification.</span></div>
          </div>

          <div className="xn-thar">
            <div className="xn-rv">
              <div className="xn-eyebrow xn-mono"><span>Measured</span><span className="xn-n">Pit growth</span></div>
              <h3 className="xn-h3">Thar coalfield Block II, Sindh, Pakistan.</h3>
              <p className="xn-lede">A box cut in 2017 becomes a benched open pit with the coal floor exposed, ringed by overburden dumps. The disturbed footprint since March 2017 is measured on every date: the figure a rehabilitation bond or an ESG report asks for.</p>
            </div>
            <div className="xn-thar-strip xn-tiles" aria-label="Thar coalfield Block II, true colour, spring dates">
              <figure><Image src={asset('/p/novascope/thar-2017-tci.webp')} alt="Thar coalfield Block II, March 2017" width={720} height={666} sizes={THAR_SIZES} /><figcaption>Mar 2017<br /><b>baseline</b></figcaption></figure>
              <figure><Image src={asset('/p/novascope/thar-2018-tci.webp')} alt="Thar coalfield Block II, March 2018" width={720} height={666} sizes={THAR_SIZES} /><figcaption>Mar 2018<br /><b>81.0 ha changed</b></figcaption></figure>
              <figure><Image src={asset('/p/novascope/thar-2019-tci.webp')} alt="Thar coalfield Block II, March 2019" width={720} height={666} sizes={THAR_SIZES} /><figcaption>Mar 2019<br /><b>95.0 ha changed</b></figcaption></figure>
              <figure><Image src={asset('/p/novascope/thar-2024-change.webp')} alt="Ground changed since March 2017 at Thar coalfield Block II, March 2024" width={720} height={666} sizes={THAR_SIZES} /><figcaption>Mar 2024<br /><b>346.9 ha changed</b></figcaption></figure>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== 5. Nine years ===================== */}
      <section className="xn-pin" id="xn-years" aria-labelledby="xn-y-h">
        <div className="xn-stick"><div className="xn-wrap xn-scene-grid">
          <div>
            <div className="xn-eyebrow xn-mono"><span>04</span><span className="xn-n">Time</span></div>
            <h2 className="xn-h2" id="xn-y-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Nine years</span></span><span className="xn-ln"><span>of one place.</span></span></h2>
            <div className="xn-year" id="xn-yr" aria-live="polite" style={{ marginTop: '22px' }}>2017</div>
            <p className="xn-mono" id="xn-yr-ha" style={{ marginTop: '12px', color: 'var(--muted)' } as CSSProperties}>Baseline, October 2017</p>
            <svg className="xn-chart" id="xn-chart" viewBox="0 0 460 120" role="img" aria-label="Hectares of ground changed since October 2017, per year">
              {YEARS.map(([y, h], i) => {
                const x = 6 + i * 45.5, bh = h ? Math.max(2, (h / MAX_HA) * 86) : 2;
                return (
                  <g key={y}>
                    <rect x={x} y={96 - bh} width="30" height={bh} rx="3" fill={i === 0 ? '#1F5EFF' : '#E2E7EF'} data-i={i} />
                    <text x={x + 15} y="114" textAnchor="middle" fontSize="10" fill="#8A93A3" style={{ fontFamily: 'var(--mono)' }}>{String(y).slice(2)}</text>
                  </g>
                );
              })}
            </svg>
            <input className="xn-range" id="xn-yr-range" type="range" min="0" max="9" step="0.01" defaultValue="0" aria-label="Year" />
            <button type="button" className="xn-switch" id="xn-yr-mask" role="switch" aria-checked="false"><i></i>Show change since 2017</button>
            <p className="xn-cap xn-mono">A 2.6 km window at the Reko Diq copper-gold project, Balochistan, Pakistan, every October, one shared tone curve. Changed ground is measured against October 2017.</p>
          </div>
          <div className="xn-tl-frame" id="xn-tl">
            {YEARS.map(([y], i) => (
              <img key={`t${y}`} data-set="tci" src={`${A}reko-${y}-tci.webp`} alt={`Reko Diq project site, October ${y}`} loading="lazy" decoding="async" style={{ opacity: i === 0 ? 1 : 0, zIndex: i === 1 ? 2 : 1 }} />
            ))}
            {YEARS.map(([y]) => (
              <img key={`c${y}`} data-set="chg" src={y === 2017 ? `${A}reko-2017-tci.webp` : `${A}reko-${y}-change.webp`} alt={`Ground changed since 2017, October ${y}`} loading="lazy" decoding="async" style={{ display: 'none' }} />
            ))}
          </div>
        </div></div>
      </section>

      {/* ===================== 6. Outcomes ===================== */}
      <section className="xn-outcomes" id="xn-outcomes" aria-labelledby="xn-o-h">
        <div className="xn-wrap">
          <div className="xn-eyebrow xn-mono"><span>05</span><span className="xn-n">Monitoring</span></div>
          <h2 className="xn-h2" id="xn-o-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Monitoring that</span></span><span className="xn-ln"><span>reads the ground.</span></span></h2>
          <p className="xn-lede xn-rv" style={{ marginTop: '22px' }}>Water, fire, crops and forest, each measured from the bands on the 1 m grid. Drag across any image to compare dates.</p>
          <div className="xn-ogrid" id="xn-ogrid">
            {OUT.map((o) => (
              <article className="xn-card xn-rv" key={o.a}>
                <div className="xn-mini" data-mini>
                  <img src={`${A}${o.a}.webp`} alt={`${o.t}, ${o.la}`} loading="lazy" decoding="async" />
                  <div className="xn-win" style={{ transform: 'translate3d(50%,0,0)' }}><img src={`${A}${o.b}.webp`} alt={`${o.t}, ${o.lb}`} loading="lazy" decoding="async" style={{ transform: 'translate3d(-50%,0,0)' }} /></div>
                  <div className="xn-line" style={{ transform: 'translate3d(50%,0,0)' }}></div><span className="xn-t xn-l">{o.la}</span><span className="xn-t xn-r">{o.lb}</span>
                  <input type="range" min="0" max="100" defaultValue="50" aria-label={`Compare ${o.la} with ${o.lb}`} />
                </div>
                <div className="xn-body"><span className="xn-k xn-mono">{o.k}</span><h3>{o.t}</h3><div className="xn-num">{o.n}<small>{o.u}</small></div><p>{o.p}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 7. Fidelity ===================== */}
      <section className="xn-fidelity" id="xn-fidelity" aria-labelledby="xn-f-h">
        <div className="xn-wrap">
          <div className="xn-eyebrow xn-mono"><span>06</span><span className="xn-n">Validation</span></div>
          <h2 className="xn-h2" id="xn-f-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Verified,</span></span><span className="xn-ln"><span>not claimed.</span></span></h2>
          <div className="xn-fid">
            <div className="xn-rv">
              <p className="xn-lede">The test is simple and repeatable: average the 1 m output back to 10 m and compare it with the original scene, band by band, over a 1 km window. If the detail were invented, the averages would drift. They do not.</p>
              <figure className="xn-trip xn-tiles">
                <div><Image src={asset('/p/novascope/validate-orig10m.webp')} alt="Original 10 metre scene" width={720} height={666} sizes={TRIP_SIZES} /><figcaption>Original 10 m</figcaption></div>
                <div><Image src={asset('/p/novascope/validate-1m.webp')} alt="NovaScope 1 metre product" width={720} height={666} sizes={TRIP_SIZES} /><figcaption>NovaScope 1 m</figcaption></div>
                <div><Image src={asset('/p/novascope/validate-back10m.webp')} alt="1 metre product averaged back to 10 metres" width={720} height={666} sizes={TRIP_SIZES} /><figcaption>1 m averaged to 10 m</figcaption></div>
              </figure>
              <p className="xn-cap xn-mono">New Administrative Capital, Egypt, 15 Mar 2025, 1 km window.</p>
            </div>

          </div>
        </div>
      </section>

      {/* ===================== 8. Close ===================== */}
      <section className="xn-close xn-ink" aria-labelledby="xn-z-h">
        <div className="xn-wrap">
          <div className="xn-eyebrow xn-mono"><span>07</span><span className="xn-n">Delivery</span></div>
          <h2 className="xn-h2" id="xn-z-h" style={{ marginTop: '18px' }}><span className="xn-ln"><span>Draw an area.</span></span><span className="xn-ln"><span>Pick a date.</span></span><span className="xn-ln"><span>Read the ground.</span></span></h2>
          <div className="xn-deliver xn-stg" id="xn-deliver">
            <div><span className="xn-k xn-mono">01</span><h3>Order from a map</h3><p>Customers draw an area, choose any date since 2017 and order online.</p></div>
            <div><span className="xn-k xn-mono">02</span><h3>Ten bands at 1 m</h3><p>Analysis-ready GeoTIFFs with visible, red edge, near infrared and shortwave infrared bands.</p></div>
            <div><span className="xn-k xn-mono">03</span><h3>ZAR-3 for clear sky</h3><p>The clear-sky model, suited to arid regions where clear scenes are common.</p></div>
            <div><span className="xn-k xn-mono">04</span><h3>HAH-5 for all weather</h3><p>Handles cloud and haze for persistently cloudy sites, for enterprise teams.</p></div>
            <span className="xn-rail" aria-hidden="true"><i></i></span>
          </div>
          <div className="xn-cta xn-rv"><a className="xn-btn xn-btn-primary" href="https://novascope.uk" target="_blank" rel="noopener">Visit novascope.uk
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></a>
            <a className="xn-btn xn-btn-ghost" href="/">Back to the portfolio</a></div>
          <div className="xn-foot xn-mono"><span>NovaScope by AOS Tech · Case study by Adil Munawar</span><span>All imagery shows public places, not client work.</span></div>
        </div>
      </section>
      </main>
      <footer className="xn-sfoot">
        <p className="xn-fs-big xn-rv">We create <em>full-scale solutions.</em></p>
        <p className="xn-fs-sub xn-rv">NovaScope is one of them. Around the imagery sit the models, pipelines, platforms, dashboards and cloud that put it to work, designed, built and run as one system.</p>
        <div className="xn-fs-row xn-mono"><span>© 2026 Adil Munawar · Head of AI, AOS Group · Co-founder, NovaScope</span><span><a href="/">Back to the portfolio</a> · <a href="/software">Software and services</a></span></div>
      </footer>
    </>
  );
}
