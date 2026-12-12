import type { CSSProperties } from 'react';
import { servicesSection as s } from '@/content/capabilities';
import ServiceArt from './ServiceArt';
import ServiceSpot from './ServiceSpots';
import { services } from '@/content/profile';

const delay = (i: number) => (i % 4 ? ` d${i % 4}` : '');

/** The eight service lines in four staggered columns, two cards each (col 3 sits highest, col 1 lowest under the intro). */
const COLS = [0, 1, 2, 3].map((c) => services.slice(c * 2, c * 2 + 2));
/** Five invisible strips over each stage: hovering one tilts the art and parts its depth layers toward the pointer (CSS only, fine pointers only). */
const ZONES = [0, 1, 2, 3, 4];

/** How we work together: the eight service lines as staggered cards with animated spot illustrations, then four services (chips, tool stack, engagement model, an animated illustration) and the four-step process. */
export default function Services() {
  return (
    <section className="sec" id="services">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">{s.num}</span>
          <h2 className="h2 lines">
            {s.headline.map((l) => (
              <span className="ln" key={l.text}><span>{l.em ? <em>{l.text}</em> : l.text}</span></span>
            ))}
          </h2>
          <p className="sec-lede rise d2">{s.lede}</p>
        </div>
        <div className="sv" data-reveal>
          <div className="sv-intro rise">
            <p className="sec-label mono"><span className="n">{String(services.length).padStart(2, '0')}</span>Service lines</p>
            <p className="sv-lede">From imagery and models to the apps, pipelines and infrastructure around them, delivered <em>end to end.</em></p>
          </div>
          {COLS.map((col, c) => (
            <ul className="sv-col" key={c}>
              {col.map((it, r) => (
                <li className={`sv-card rise${delay(c + r)}`} key={it.id} style={{ '--k': (c + r) % 4, '--n': c * 2 + r } as CSSProperties}>
                  <div className="sv-in">
                    <div className="sv-stage">
                      {ZONES.map((z) => <i className="sv-z" key={z} aria-hidden="true" />)}
                      <span className="sv-glow" aria-hidden="true" />
                      <ServiceSpot id={it.id} />
                    </div>
                    <div className="sv-body">
                      <span className="sv-n mono">{String(c * 2 + r + 1).padStart(2, '0')}</span>
                      <h3>{it.title}</h3>
                      <p>{it.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ))}
        </div>
        <p className="sv-sub sec-label mono" data-reveal><span className="n">{String(s.items.length).padStart(2, '0')}</span>Core engagements</p>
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
              <ServiceArt kind={it.glyph} />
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
