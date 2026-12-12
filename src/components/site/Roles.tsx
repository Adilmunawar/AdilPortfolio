import { roles } from '@/content/profile';

const DOES = ['Lead AI teams and roadmaps', 'Geospatial and Earth-observation AI', 'Production ML platforms', 'Agentic AI and MCP', 'Full-stack web systems', 'Data, cloud and security'];

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/**
 * Roles: a horizontal scroll-snap carousel, two cards per view on wide screens and one with a peek on phones.
 * Works as a plain scroller without JS; fx/roles.ts wires the pill dots, the counter, the arrows (eased glide) and
 * the progress rail. Cards gain depth as they scroll in and out (CSS scroll timeline, class fallback in fx/roles.ts).
 */
export default function Roles() {
  return (
    <section className="sec" id="roles" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head roles-head" data-reveal>
          <span className="secnum" aria-hidden="true">03</span>
          <h2 className="h2 lines"><span className="ln"><span>Where I lead,</span></span><span className="ln"><span><em>and what I own.</em></span></span></h2>
        </div>
        <div className="roles-wrap" data-reveal>
          <div className="roles-track" id="roles-track" tabIndex={0} role="region" aria-roledescription="carousel" aria-label="Roles, scroll sideways for more">
            {roles.map((r, i) => (
              <article key={r.org} className={r.primary ? 'role r-main' : 'role'} style={{ ['--i' as string]: Math.min(i, 3) }} aria-roledescription="slide" aria-label={`${i + 1} of ${roles.length}: ${r.title}, ${r.org}`}>
                <div className="rk mono"><span>{String(i + 1).padStart(2, '0')}</span><span>{r.since}</span></div>
                <div className="rmain">
                  <h3>{r.title}</h3>
                  <p className="ro">{r.org}</p>
                  <p className="rscope">{r.scope}</p>
                </div>
                <ul className="rt">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="rrail" aria-hidden="true"><i id="roles-thumb" /></div>
          <div className="roles-ui">
            <div className="rdots" role="group" aria-label="Choose a role">
              {roles.map((r, i) => (
                <button key={r.org} type="button" data-i={i} aria-label={`Show ${r.title}, ${r.org}`} aria-current={i === 0 ? 'true' : undefined}><i /></button>
              ))}
            </div>
            <span className="rcount mono" aria-hidden="true"><b id="roles-n">01</b> / <span id="roles-t">{String(roles.length).padStart(2, '0')}</span></span>
            <div className="rarrows">
              <button type="button" className="rarrow" data-dir="-1" aria-label="Previous role" disabled><Arrow flip /></button>
              <button type="button" className="rarrow" data-dir="1" aria-label="Next role"><Arrow /></button>
            </div>
          </div>
        </div>
        <div className="does" data-reveal>
          <span className="mono">What I do</span>
          <ul>{DOES.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
