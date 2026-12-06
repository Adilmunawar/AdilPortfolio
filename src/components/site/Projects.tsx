import { projects, KIND_LABEL, FILTERS, firstSentence } from '@/content/projects';

const ARROW = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

/**
 * Projects index: every published entry in projects.json, one row each, linking to /projects/[slug].
 * The filter buttons work through fx/projects.ts; without JavaScript every row stays visible.
 */
export default function Projects() {
  const count = (k: string) => (k === 'all' ? projects.length : projects.filter((p) => p.kind === k).length);
  return (
    <section className="sec" id="projects" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">08</span>
          <div className="sec-label mono"><span className="n">08</span><span>Projects index</span></div>
          <h2 className="h2 lines"><span className="ln"><span>Everything</span></span><span className="ln"><span><em>else we built.</em></span></span></h2>
          <p className="sec-lede rise d2">Models, products and open source, kept in one place. Private and client systems have no public repository.</p>
        </div>
        <div className="filters" id="pfilters" role="group" aria-label="Filter projects">
          {FILTERS.map(([k, label]) => (
            <button key={k} className="filter" type="button" data-f={k} aria-pressed={k === 'all'}>{label}<span className="mono">{count(k)}</span></button>
          ))}
        </div>
        <ol className="plist" id="plist">
          {projects.map((p, i) => (
            <li className="prow" key={p.slug} data-t={p.kind}>
              <span className="n mono">{String(i + 1).padStart(2, '0')}</span>
              <b><a className="pl" href={`/projects/${p.slug}`}>{p.title}</a></b>
              <p>{firstSentence(p.description)}</p>
              <span className="ty mono">{KIND_LABEL[p.kind]}{p.kind === 'model' ? ' · private' : ''}</span>
              <span className="lk">
                {p.live ? <a href={p.live} target="_blank" rel="noopener" aria-label={`${p.title}, live site`}>Live</a> : null}
                {p.github ? <a href={p.github} target="_blank" rel="noopener" aria-label={`${p.title}, source code`}>Code</a> : null}
                {!p.live && !p.github ? <span className="go" aria-hidden="true">{ARROW}</span> : null}
              </span>
            </li>
          ))}
        </ol>
        <p className="pcount mono" id="pcount" aria-live="polite">{projects.length} projects</p>
      </div>
    </section>
  );
}
