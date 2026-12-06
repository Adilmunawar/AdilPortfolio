/* eslint-disable @next/next/no-img-element -- small third-party SVG logos, as on the original site */
import { toolkit } from '@/content/capabilities';
import Marquee from './Marquee';

/** Toolkit: full-width rows drifting left and right in turn, on the page itself (no cards). See Marquee. */
export default function Toolkit() {
  return (
    <section className="sec" id="toolkit" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="tk-head" data-reveal>
          <div className="sec-label mono"><span className="n">TK</span><span>{toolkit.label}</span></div>
          <p>{toolkit.lede}</p>
        </div>
      </div>
      <div className="mq-rows" data-reveal>
        {toolkit.rows.map((row, i) => (
          <div className={`mq-row rise d${Math.min(i + 1, 4)}`} key={row.title} role="group" aria-label={`${row.title} tools`}>
            <div className="wrap"><h3 className="mq-title mono"><b>{String(i + 1).padStart(2, '0')}</b>{row.title}</h3></div>
            {row.logos ? (
              <Marquee dir={row.dir} itemClass="tk-logo" min={12} perItem={4.6} items={row.logos.map((l) => ({
                key: l.alt,
                node: <><img src={l.src} alt={l.alt} width={40} height={40} decoding="async" className={l.inv ? 'inv' : undefined} /><span>{l.alt}</span></>,
              }))} />
            ) : (
              <Marquee dir={row.dir} itemClass="tk-word" min={10} perItem={4.2} items={(row.names ?? []).map((n) => ({
                key: n, node: <>{n}<i aria-hidden="true" /></>,
              }))} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
