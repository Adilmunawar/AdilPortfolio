/* eslint-disable @next/next/no-img-element -- small third-party SVG logos, as on the original site */
import { toolkit } from '@/content/capabilities';
import Marquee from './Marquee';

/**
 * Toolkit: full-width rows drifting left and right in turn, on the page itself (no cards). See Marquee. Each row
 * slides in from the side it drifts toward; fx/marquee.ts eases the drift with scroll speed and to a stop on hover.
 */
export default function Toolkit() {
  return (
    <section className="sec" id="toolkit" style={{ paddingTop: 0 }}>
      <h2 className="sr">{toolkit.label}</h2>
      <div className="mq-rows" data-reveal>
        {toolkit.rows.map((row, i) => (
          <div className={`mq-row rise d${Math.min(i + 1, 4)}`} data-dir={row.dir} key={row.title} role="group" aria-label={`${row.title} tools`}>
            {row.logos ? (
              <Marquee dir={row.dir} itemClass="tk-logo" min={10} perItem={4.6} items={row.logos.map((l) => ({
                key: l.alt,
                node: <><img src={l.src} alt={l.alt} width={58} height={58} decoding="async" className={l.inv ? 'inv' : undefined} /><span>{l.alt}</span></>,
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
