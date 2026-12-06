import { roles } from '@/content/profile';

const DOES = ['Lead AI teams and roadmaps', 'Geospatial and Earth-observation AI', 'Production ML platforms', 'Agentic AI and MCP', 'Full-stack web systems', 'Data, cloud and security'];

export default function Roles() {
  return (
    <section className="sec" id="roles" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">03</span>
          <div className="sec-label mono"><span className="n">03</span><span>Roles</span></div>
          <h2 className="h2 lines"><span className="ln"><span>Where I lead,</span></span><span className="ln"><span><em>and what I own.</em></span></span></h2>
        </div>
        <div className="roles">
          {roles.map((r, i) => (
            <article key={r.org} className={r.primary ? 'role r-main' : 'role'} data-reveal>
              <div className="rk mono"><span>{String(i + 1).padStart(2, '0')}</span><span>{r.since}</span></div>
              <h3>{r.title}</h3>
              <p className="ro">{r.org}</p>
              <p className="rd">{r.scope}</p>
              <ul className="rt">{r.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            </article>
          ))}
        </div>
        <div className="does" data-reveal>
          <span className="mono">What I do</span>
          <ul>{DOES.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
