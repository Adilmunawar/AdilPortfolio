import Image from 'next/image';
import type { CSSProperties } from 'react';
import { bands } from '@/content/capabilities';

/**
 * NovaScope ten-band stack: one 1 m scene as true colour, the visible bands, the red-edge, near- and
 * shortwave-infrared composites and four indices. fx/bands.ts fans the layers out with scroll and lifts one at a time.
 */
export default function Bands() {
  const bottomUp = [...bands.layers].reverse();
  return (
    <section className="bands" id="bands" aria-labelledby="bands-h">
      <div className="wrap bands-in">
        <div className="bands-copy" data-reveal>
          <div className="sec-label mono"><span className="n">NS</span><span>{bands.label}</span></div>
          <h2 className="h2" id="bands-h">One scene,<br /><em>every layer.</em></h2>
          <p className="bands-lede">{bands.lede}</p>
          <ol className="bands-list" id="bands-list">
            {bands.layers.map((l) => (
              <li key={l.k}>
                <button type="button" data-k={l.k} aria-pressed="false" style={{ '--sw': l.swatch } as CSSProperties}>
                  <i />{l.name}<small>{l.kind}</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="bands-stage" id="bands-stage" aria-hidden="true">
          <div className="bands-stack" id="bands-stack">
            {bottomUp.map((l, i) => (
              <div className="bl" data-k={l.k} data-lb={l.name} key={l.k} style={{ '--z': (i * 4).toFixed(1) } as CSSProperties}>
                <Image src={`/p/home/stack/${l.k}.webp`} alt="" width={520} height={520} sizes="(max-width: 900px) 64vw, 380px" />
              </div>
            ))}
          </div>
          <div className="bands-tag mono" id="bands-tag">{bands.defaultTag}</div>
        </div>
      </div>
      <div className="wrap bands-cap mono"><span>{bands.caption}</span><span>NovaScope</span></div>
    </section>
  );
}
