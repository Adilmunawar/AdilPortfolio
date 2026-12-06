import { servicesSection as s, type Glyph } from '@/content/capabilities';

/** The little pipeline glyph beside each service: a source, a destination and three packets flowing (CSS keyframes). */
function ServiceGlyph({ kind }: { kind: Glyph }) {
  return (
    <svg className="glyph" viewBox="0 0 160 40" aria-hidden="true">
      <path d="M6 20H154" stroke="#D3DBE8" />
      {kind === 'eo' && <><circle cx="6" cy="20" r="4" fill="#0B2A7A" /><circle cx="154" cy="20" r="4" fill="#1F5EFF" /></>}
      {kind === 'rag' && <><rect x="2" y="14" width="10" height="12" rx="2" fill="#0B2A7A" /><rect x="148" y="14" width="10" height="12" rx="2" fill="#1F5EFF" /></>}
      {kind === 'prod' && <><circle cx="6" cy="20" r="4" fill="#0B2A7A" /><rect x="146" y="12" width="12" height="16" rx="3" fill="#1F5EFF" /></>}
      {kind === 'data' && <><ellipse cx="8" cy="20" rx="6" ry="8" fill="#0B2A7A" /><circle cx="154" cy="20" r="4" fill="#1F5EFF" /></>}
      <circle className="dot" cx="12" cy="20" r="3" fill="#1F5EFF" />
      <circle className="dot" cx="12" cy="20" r="3" fill="#1F5EFF" />
      <circle className="dot" cx="12" cy="20" r="3" fill="#1F5EFF" />
    </svg>
  );
}

const delay = (i: number) => (i % 4 ? ` d${i % 4}` : '');

/** How we work together: four services (chips, tool stack, engagement model) and the four-step process. Static. */
export default function Services() {
  return (
    <section className="sec" id="services">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">{s.num}</span>
          <div className="sec-label mono"><span className="n">{s.num}</span><span>{s.label}</span></div>
          <h2 className="h2 lines">
            {s.headline.map((l) => (
              <span className="ln" key={l.text}><span>{l.em ? <em>{l.text}</em> : l.text}</span></span>
            ))}
          </h2>
          <p className="sec-lede rise d2">{s.lede}</p>
        </div>
        <ul className="svc" data-reveal>
          {s.items.map((it, i) => (
            <li className={`rise${delay(i)}`} key={it.title}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{it.title}</h3>
                <div className="del">{it.chips.map((c) => <span className="chip" key={c}>{c}</span>)}</div>
                <div className="stk mono">{it.stack.map((t) => <span key={t}>{t}</span>)}</div>
                <p className="eng">{it.engagement}</p>
              </div>
              <p>{it.text}</p>
              <ServiceGlyph kind={it.glyph} />
            </li>
          ))}
        </ul>
        <div className="steps" data-reveal>
          {s.steps.map((st, i) => (
            <div className={`step rise${delay(i)}`} key={st.title}>
              <span className="mono">Step {String(i + 1).padStart(2, '0')}</span>
              <b>{st.title}</b>
              <p>{st.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
