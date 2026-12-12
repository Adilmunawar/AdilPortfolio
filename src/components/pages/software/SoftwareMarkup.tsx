import { asset } from '@/lib/asset';
import type { CSSProperties } from 'react';
import Image from 'next/image';

/** Earlier personal products (AdiCorp HR, AdiGaze, AdiNox, ARGUS). Open decision: shown in the prototype; flip to hide. */
export const SHOW_EARLIER_PRODUCTS = true;
const PANEL_SIZES = '(min-width: 1024px) 560px, (min-width: 768px) 90vw, 100vw';

/** /software markup, ported from design/hero-concepts/software.html. Server component; behaviour lives in SoftwareFX. */
export default function SoftwareMarkup() {
  return (
    <>
      <nav className="xs-sitenav" aria-label="Site"><a className="xs-brand xs-mono" href="/"><i></i>Adil Munawar</a>
        <div className="xs-snl"><a href="/#work">Work</a><a href="/#capabilities">Capabilities</a><a href="/#zenith">Ask my AI</a><a href="/#proof">Proof</a></div>
        <a className="xs-sncta" href="/#contact">Start a conversation</a></nav>

      <header className="xs-intro" id="xs-intro">
        <div>
          <h1 aria-label="Software that institutions run on."><span className="xs-ln"><span>Software that</span></span><span className="xs-ln"><span>institutions run on.</span></span></h1>
        </div>
        <p className="xs-lede">The models matter only when the platform around them holds. Alongside the AI work I lead the systems that carry it: <strong>land records for a provincial authority</strong>, <strong>operations for a multi-mill agribusiness</strong>, a <strong>Government of Sindh</strong> livestock and fisheries platform, and products for international clients. Built, optimised and kept fast under real load.</p>
        <div className="xs-sectors" aria-label="Sectors"><span>Government</span><span>Agribusiness</span><span>International clients</span><span>Internal platforms</span></div>
      </header>

      <section className="xs-wall" id="xs-wall" aria-label="Systems">
        <div className="xs-wall-sticky">
          <div className="xs-wall-head xs-mono"><span id="xs-counter">01 / 05</span><span className="xs-wall-progress" aria-hidden="true"><i id="xs-wall-bar"></i></span><span>Scroll</span></div>
          <div className="xs-track" id="xs-track">

            {/* 1. PLRA land records: performance story */}
            <article className="xs-panel" data-reveal>
              <div>
                <div className="xs-kicker"><span className="xs-tag xs-num">01</span><span className="xs-tag">Punjab Land Records Authority</span><span className="xs-tag">Data platform</span></div>
                <h2>Land records that stay fast as the programme grows.</h2>
                <p className="xs-sum">The land record digitisation programme with the Punjab Land Records Authority, delivered through AOS. I optimised the platform's data layer so it stays responsive as records keep flowing in.</p>
                <ul className="xs-delivered">
                  <li>Optimised the database behind the platform.</li>
                  <li>Reduced response latency and server load.</li>
                  <li>Shipped advanced features on top of the faster core.</li>
                </ul>
                <p className="xs-note xs-mono">States below are illustrative. No figures are published for this programme.</p>
              </div>
              <div className="xs-scene">
                <div className="xs-canvas xs-frame">
                  <div className="xs-gauges" id="xs-gauges">
                    <div className="xs-gauge"><svg viewBox="0 0 200 120" aria-hidden="true">
                        <defs><linearGradient id="xs-gg" x1="0" x2="1"><stop offset="0" stopColor="#1F9D63"/><stop offset=".55" stopColor="#E7B33A"/><stop offset="1" stopColor="#D2453E"/></linearGradient></defs>
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#E6ECF5" strokeWidth="14" strokeLinecap="round"/>
                        <path className="xs-arc" pathLength={100} d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#xs-gg)" strokeWidth="14" strokeLinecap="round" opacity=".85"/>
                        <g className="xs-needle"><line x1="100" y1="100" x2="100" y2="34" stroke="#0B1426" strokeWidth="3" strokeLinecap="round"/></g>
                        <circle cx="100" cy="100" r="7" fill="#0B1426"/></svg>
                      <div className="xs-lbl">Query load</div><div className="xs-state">state <b data-b="heavy" data-a="light">heavy</b></div></div>
                    <div className="xs-gauge"><svg viewBox="0 0 200 120" aria-hidden="true">
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#E6ECF5" strokeWidth="14" strokeLinecap="round"/>
                        <path className="xs-arc" pathLength={100} d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#xs-gg)" strokeWidth="14" strokeLinecap="round" opacity=".85"/>
                        <g className="xs-needle"><line x1="100" y1="100" x2="100" y2="34" stroke="#0B1426" strokeWidth="3" strokeLinecap="round"/></g>
                        <circle cx="100" cy="100" r="7" fill="#0B1426"/></svg>
                      <div className="xs-lbl">Response latency</div><div className="xs-state">state <b data-b="slow" data-a="fast">slow</b></div></div>
                    <div className="xs-gauge"><svg viewBox="0 0 200 120" aria-hidden="true">
                        <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="#E6ECF5" strokeWidth="14" strokeLinecap="round"/>
                        <path className="xs-arc" pathLength={100} d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="url(#xs-gg)" strokeWidth="14" strokeLinecap="round" opacity=".85"/>
                        <g className="xs-needle"><line x1="100" y1="100" x2="100" y2="34" stroke="#0B1426" strokeWidth="3" strokeLinecap="round"/></g>
                        <circle cx="100" cy="100" r="7" fill="#0B1426"/></svg>
                      <div className="xs-lbl">Server load</div><div className="xs-state">state <b data-b="strained" data-a="steady">strained</b></div></div>
                  </div>
                  <div className="xs-ba" role="group" aria-label="Compare before and after">
                    <button type="button" data-ba="before" aria-pressed="false">Before</button>
                    <button type="button" data-ba="after" aria-pressed="true">After optimisation</button>
                  </div>
                </div>
                <div className="xs-cap xs-mono"><span>Illustrative states, not measurements</span><span>AOS · land records</span></div>
              </div>
            </article>

            {/* 2. AdiARC + Pulse uploader */}
            <article className="xs-panel" data-reveal>
              <div>
                <div className="xs-kicker"><span className="xs-tag xs-num">02</span><span className="xs-tag">AOS internal platform</span><span className="xs-tag">Records operations</span></div>
                <h2>AdiARC: the operations suite behind records digitisation.</h2>
                <p className="xs-sum">An internal platform I built for AOS teams digitising legacy land revenue records. At its core is Pulse, the upload system that moves scanned registers into the provincial eRecord portal reliably, even from low-end office PCs.</p>
                <ul className="xs-delivered">
                  <li>Bulk upload of scanned register volumes, matched across a territory with mismatches surfaced first.</li>
                  <li>Validation, safe deletion with checked backups and restore, plus a mock server for testing.</li>
                  <li>An AI assistant grounded in the records schema, production tracking per district and team, and an inheritance calculator.</li>
                </ul>
                <p className="xs-note xs-mono">No citizen or record data is shown. Diagram is illustrative.</p>
              </div>
              <div className="xs-scene">
                <div className="xs-canvas xs-frame" data-run>
                  <svg className="xs-pipe" viewBox="0 0 700 280" role="img" aria-label="Pulse upload flow: scanned registers are matched, validated, uploaded, verified and backed up, then synchronised with the eRecord portal. Mismatches are routed to review.">
                    <path className="xs-wire" d="M 70 130 L 630 130"/><path className="xs-wire-on" pathLength={1} d="M 70 130 L 630 130"/>
                    <path className="xs-wire" d="M 210 130 L 210 210 L 350 210"/><path className="xs-wire-on xs-br" pathLength={1} d="M 210 130 L 210 210 L 350 210"/>
                    <g className="xs-pkts"><rect className="xs-halo" x="570" y="100" width="120" height="60" rx="10"/></g>
                    <g className="xs-node" style={{ '--d': '.2s' } as CSSProperties}><rect x="10" y="100" width="120" height="60" rx="10"/><text x="70" y="126" textAnchor="middle">Scanned registers</text><text className="xs-sub" x="70" y="144" textAnchor="middle">sorted in browser</text></g>
                    <g className="xs-node" style={{ '--d': '.6s' } as CSSProperties}><rect x="150" y="100" width="120" height="60" rx="10"/><text x="210" y="126" textAnchor="middle">Territory match</text><text className="xs-sub" x="210" y="144" textAnchor="middle">mismatches first</text></g>
                    <g className="xs-node xs-key" style={{ '--d': '1s' } as CSSProperties}><rect x="290" y="100" width="120" height="60" rx="10"/><text x="350" y="126" textAnchor="middle">Validate and upload</text><text className="xs-sub" x="350" y="144" textAnchor="middle">bulk, resumable</text></g>
                    <g className="xs-node" style={{ '--d': '1.4s' } as CSSProperties}><rect x="430" y="100" width="120" height="60" rx="10"/><text x="490" y="126" textAnchor="middle">Verify and back up</text><text className="xs-sub" x="490" y="144" textAnchor="middle">restore ready</text></g>
                    <g className="xs-node xs-key" style={{ '--d': '1.8s' } as CSSProperties}><rect x="570" y="100" width="120" height="60" rx="10"/><text x="630" y="126" textAnchor="middle">eRecord portal</text><text className="xs-sub" x="630" y="144" textAnchor="middle">synchronised</text></g>
                    <g className="xs-node" style={{ '--d': '1.3s' } as CSSProperties}><rect x="290" y="186" width="120" height="48" rx="10"/><text x="350" y="208" textAnchor="middle">Review queue</text><text className="xs-sub" x="350" y="224" textAnchor="middle">human check</text></g>
                    <g className="xs-pkts"><circle className="xs-pkt" r="5" fill="#1F5EFF"/><circle className="xs-pkt" r="5" fill="#1F5EFF"/><circle className="xs-pkt" r="5" fill="#1F5EFF"/>
                    <circle className="xs-pkt xs-warn" r="5" fill="#E7B33A"/></g>
                    <text className="xs-ptitle" x="20" y="40" style={{ font: '500 10.5px var(--mono)', fill: '#8A93A3' } as CSSProperties}>PULSE UPLOAD FLOW</text>
                    <text className="xs-ptitle" x="20" y="62" style={{ font: '600 15px var(--sans)', fill: '#0B1426' } as CSSProperties}>Every volume matched, validated and recoverable</text>
                  </svg>
                </div>
                <div className="xs-stack" style={{ marginTop: '16px' }}>
                  <div className="xs-frame"><div className="xs-bar"><i></i><i></i><i></i><span>AdiARC · Smart image sorter</span></div><Image src={asset('/p/software/adiarc-sorter.webp')} alt="AdiARC smart image sorter workspace setup screen" width={1366} height={768} sizes={PANEL_SIZES} /></div>
                </div>
              </div>
            </article>

            {/* 3. Mills platform */}
            <article className="xs-panel" data-reveal>
              <div>
                <div className="xs-kicker"><span className="xs-tag xs-num">03</span><span className="xs-tag">Zaraat Dost · AOS Group</span><span className="xs-tag">Multi-mill platform</span></div>
                <h2>One platform for every mill, from catchment to parcel.</h2>
                <p className="xs-sum">Zaraat Dost's multi-mill dashboard runs survey, satellite, harvest and finance views from the mill down to the village and the parcel. I took its data layer and satellite modules to production grade.</p>
                <ul className="xs-delivered">
                  <li>Optimised the database and reduced latency and server load.</li>
                  <li>Built the weekly harvest engine and the corporate crop-monitoring studio.</li>
                  <li>Served 1 metre imagery as map tiles to the dashboards and to surveyors' phones in the field.</li>
                </ul>
              </div>
              <div className="xs-scene">
                <div className="xs-canvas xs-frame">
                  <svg className="xs-mills" viewBox="0 0 700 380" role="img" aria-label="Illustrative mill dashboard: parcels coloured by crop and harvest state beside progress bars.">
                    <text x="24" y="38" className="xs-mono-s">MILL OPERATIONS · ILLUSTRATIVE</text>
                    <text x="24" y="60" style={{ font: '600 15px var(--sans)' } as CSSProperties}>Catchment, harvest and survey in one view</text>
                    <g transform="translate(24 84)">
                      <polygon className="xs-parcel xs-c" points="0,10 92,0 104,70 8,84"/><polygon className="xs-parcel xs-h" points="96,0 196,8 188,74 108,70" style={{ transitionDelay: '.1s' }}/>
                      <polygon className="xs-parcel xs-p" points="200,8 300,2 306,62 192,76" style={{ transitionDelay: '.2s' }}/><polygon className="xs-parcel xs-c" points="8,88 106,74 118,160 16,170" style={{ transitionDelay: '.15s' }}/>
                      <polygon className="xs-parcel" points="110,74 190,78 200,150 122,160"/><polygon className="xs-parcel xs-h" points="194,80 306,66 314,140 204,150" style={{ transitionDelay: '.3s' }}/>
                      <polygon className="xs-parcel xs-c" points="16,174 120,164 128,250 26,262" style={{ transitionDelay: '.25s' }}/><polygon className="xs-parcel xs-p" points="124,164 204,154 214,238 132,250" style={{ transitionDelay: '.35s' }}/>
                      <polygon className="xs-parcel xs-c" points="208,154 316,144 322,226 218,238" style={{ transitionDelay: '.4s' }}/>
                    </g>
                    <g className="xs-kpi" transform="translate(372 96)">
                      <rect width="304" height="232" rx="12"/>
                      <text x="18" y="30">Harvest progress</text><text className="xs-mono-s" x="18" y="46">weekly, every clear pass</text>
                      <rect className="xs-bar-bg" x="18" y="58" width="268" height="10" rx="5"/><rect className="xs-bar-fg" x="18" y="58" width="268" height="10" rx="5" style={{ '--s': '.68' } as CSSProperties}/>
                      <text x="18" y="100">Cane mapped</text><text className="xs-mono-s" x="18" y="116">season layer</text>
                      <rect className="xs-bar-bg" x="18" y="128" width="268" height="10" rx="5"/><rect className="xs-bar-fg" x="18" y="128" width="268" height="10" rx="5" style={{ '--s': '.9', transitionDelay: '.15s' } as CSSProperties}/>
                      <text x="18" y="170">Survey coverage</text><text className="xs-mono-s" x="18" y="186">field teams on 1 m imagery</text>
                      <rect className="xs-bar-bg" x="18" y="198" width="268" height="10" rx="5"/><rect className="xs-bar-fg" x="18" y="198" width="268" height="10" rx="5" style={{ '--s': '.8', transitionDelay: '.3s' } as CSSProperties}/>
                    </g>
                    <g transform="translate(24 360)" className="xs-mono-s"><rect width="10" height="10" fill="#CFE0FF" y="-9"/><text x="16">cane</text><rect x="70" width="10" height="10" fill="#1F5EFF" y="-9"/><text x="86">harvested</text><rect x="168" width="10" height="10" fill="#8DB2FF" y="-9"/><text x="184">planned</text></g>
                  </svg>
                </div>
                <div className="xs-cap xs-mono"><span>Illustrative view, no client data</span><span>Zaraat Dost</span></div>
              </div>
            </article>

            {/* 4. LAMIS */}
            <article className="xs-panel" data-reveal>
              <div>
                <div className="xs-kicker"><span className="xs-tag xs-num">04</span><span className="xs-tag">Government of Sindh</span><span className="xs-tag xs-dev">In development</span></div>
                <h2>Livestock and fisheries, from vaccine stock to fish lots.</h2>
                <p className="xs-sum">LAMIS is one role-based portal, one offline-first field app and one API for the Livestock and Fisheries Department, delivered by AOS under a World Bank financed project.</p>
                <ul className="xs-delivered">
                  <li>Five operational dashboards, an executive province view and a report builder.</li>
                  <li>Field staff record cases, vaccinations and market prices offline and sync later.</li>
                  <li>Disease reports feed an outbreak map, alerts and a public fish-lot traceability lookup.</li>
                </ul>
                <p className="xs-note xs-mono">Screens show simulated data; names are redacted.</p>
              </div>
              <div className="xs-scene xs-stack">
                <div className="xs-frame"><div className="xs-bar"><i></i><i></i><i></i><span>LAMIS · Director dashboard, province view</span></div><Image src={asset('/p/software/lamis/province.webp')} alt="LAMIS director dashboard, province view (simulated data, names redacted)" width={1366} height={800} sizes={PANEL_SIZES} /></div>
                <div className="xs-frame"><div className="xs-bar"><i></i><i></i><i></i><span>Disease surveillance</span></div><Image src={asset('/p/software/lamis/surveillance.webp')} alt="LAMIS disease surveillance map and case list (simulated data)" width={1366} height={768} sizes={PANEL_SIZES} /></div>
              </div>
            </article>

            {/* 5. International recruitment marketplace (client unnamed) */}
            <article className="xs-panel" data-reveal>
              <div>
                <div className="xs-kicker"><span className="xs-tag xs-num">05</span><span className="xs-tag">International client</span><span className="xs-tag">Modernisation</span></div>
                <h2>A recruitment marketplace, rebuilt in two weeks.</h2>
                <p className="xs-sum">An international recruitment marketplace needed its core platform fixed and modernised. We ran a fixed two-week programme: stabilise the core, rebuild the experience, move it to the cloud and prove it at full scale.</p>
                <ul className="xs-delivered">
                  <li>Backend and database reworked; background processing and caching put where they belong.</li>
                  <li>Access control and payment integrity hardened so private data and paid features stay protected.</li>
                  <li>UI and UX rebuilt, then deployed to Azure with full-scale testing before handover.</li>
                </ul>
                <p className="xs-note xs-mono">Client name withheld.</p>
              </div>
              <div className="xs-scene">
                <div className="xs-canvas xs-frame">
                  <div className="xs-prog">
                    <p className="xs-mono" style={{ color: 'var(--faint)', marginBottom: '6px' } as CSSProperties}>TWO-WEEK PROGRAMME</p>
                    <p style={{ fontWeight: '600', fontSize: '15px', marginBottom: '18px' }}>Errors first, then the fix, then the proof</p>
                    <ol>
                      <li><span className="xs-when">Day 1</span><span className="xs-lane"><span>Cloud access and staging</span></span></li>
                      <li><span className="xs-when">Days 1 to 6</span><span className="xs-lane"><span>Database, backend and access control</span></span></li>
                      <li><span className="xs-when">Days 7 to 11</span><span className="xs-lane"><span>UI and UX rebuild</span></span></li>
                      <li><span className="xs-when">Days 12 to 14</span><span className="xs-lane"><span>Azure deployment and full-scale tests</span></span></li>
                    </ol>
                  </div>
                </div>
                <div className="xs-cap xs-mono"><span>Programme plan</span><span>Azure</span></div>
              </div>
            </article>

          </div>
        </div>
      </section>

      <section className="xs-svc xs-stg" aria-labelledby="xs-svc-title">
        <div className="xs-mono xs-svc-k">Services we provide</div>
        <h3 id="xs-svc-title">Every layer of a system, delivered by one team.</h3>
        <ul className="xs-svc-grid xs-stg" id="xs-svc-grid">
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M3 17l5-6 4 4 7-9"/><circle pathLength={1} cx="19" cy="6" r="2"/></svg><b>Machine learning and remote sensing</b><p>Field and crop maps from satellite imagery, delivered as models your team can run, with an honest evaluation.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M4 5h11v8H8l-4 3z"/><path pathLength={1} d="M15 9h5v8l-3-2h-6v-2"/></svg><b>RAG and agentic systems</b><p>Language-model systems grounded in your documents and APIs, with MCP tool servers, guardrails and cost controls.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect pathLength={1} x="3" y="4" width="18" height="14" rx="2"/><path pathLength={1} d="M3 8h18M8 21h8"/></svg><b>Full-stack products</b><p>Web products, dashboards and internal tools that put models and maps in front of the people who use them.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><ellipse pathLength={1} cx="12" cy="6" rx="7" ry="3"/><path pathLength={1} d="M5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6"/></svg><b>Data and cloud engineering</b><p>Pipelines from raw imagery and tables to queryable, monitored data, with scheduled jobs and run logs.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect pathLength={1} x="7" y="3" width="10" height="18" rx="2"/><path pathLength={1} d="M11 18h2"/></svg><b>Mobile and offline apps</b><p>Field apps that keep working without a signal and sync when they can.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 18 18z"/></svg><b>Cloud and DevOps</b><p>Containers, CI and repeatable deploys, on cloud or owned hardware.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"/><path pathLength={1} d="M9 12l2 2 4-4"/></svg><b>Security and access</b><p>Role-based access, audit trails and hardening, so private data stays private.</p></li>
          <li><span className="xs-glint" aria-hidden="true"><i></i></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="M4 18a8 8 0 1 1 16 0"/><path pathLength={1} d="M12 18l4-6"/></svg><b>Databases and performance</b><p>Query tuning that lowers latency and server load as data keeps growing.</p></li>
        </ul>
      </section>

      <section className="xs-matrix xs-stg" aria-labelledby="xs-mx-title">
        <h3 id="xs-mx-title">Data, dashboards, field apps, cloud and security, delivered together.</h3>
        <div className="xs-mx-wrap">
          <table className="xs-mx" id="xs-mx">
            <thead><tr><th scope="col" style={{ textAlign: 'left' }}>Programme</th><th scope="col">Data and performance</th><th scope="col">Dashboards</th><th scope="col">Mobile and offline</th><th scope="col">Cloud and DevOps</th><th scope="col">Security and access</th><th scope="col">AI in the loop</th><th scope="col">Product UI</th></tr></thead>
            <tbody>
              <tr><th scope="row">Land records<small>PLRA</small></th><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td></tr>
              <tr><th scope="row">AdiARC and Pulse<small>AOS internal</small></th><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td></tr>
              <tr><th scope="row">Mills platform<small>Zaraat Dost</small></th><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td></tr>
              <tr><th scope="row">LAMIS<small>Government of Sindh</small></th><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td></tr>
              <tr><th scope="row">Recruitment marketplace<small>International client</small></th><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot" aria-label="yes"></i></td><td><i className="xs-dot xs-o" aria-label="no"></i></td><td><i className="xs-dot" aria-label="yes"></i></td></tr>
            </tbody>
          </table>
        </div>
        <div className="xs-legend xs-mono"><span><i className="xs-dot" style={{ transform: 'none' }}></i>delivered</span><span><i className="xs-dot xs-o" style={{ transform: 'none' }}></i>not part of the scope</span></div>
      </section>

      {SHOW_EARLIER_PRODUCTS && (
      <section className="xs-earlier" aria-label="Earlier products">
        <div className="xs-mono" style={{ color: 'var(--muted)' } as CSSProperties}>Earlier products</div>
        <ul className="xs-stg">
          <li>AdiCorp HR<span>multi-tenant HR platform</span></li>
          <li>AdiGaze<span>resume intelligence</span></li>
          <li>AdiNox<span>authenticator</span></li>
          <li>ARGUS<span>sovereign private cloud blueprint</span></li>
        </ul>
      </section>
      )}

      <footer className="xs-sfoot xs-stg">
        <p className="xs-fs-big">We create <em>full-scale solutions.</em></p>
        <p className="xs-fs-sub">Not only imagery. Full-scale architectures: AI and data pipelines, platforms, dashboards, mobile apps, cloud and security, designed, built and run as one system.</p>
        <div className="xs-fs-row xs-mono"><span>© 2026 Adil Munawar · Head of AI, AOS Group · Lahore, Pakistan</span><a href="/">Back to the portfolio</a></div>
      </footer>
    </>
  );
}
