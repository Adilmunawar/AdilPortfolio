import { ASSET_BASE } from '@/lib/asset';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { bands } from '@/content/capabilities';

/**
 * NovaScope ten-band stack: one 1 m scene as true colour, the visible bands, the red-edge, near- and
 * shortwave-infrared composites and four indices. fx/bands.ts fans the deck with scroll and pulls one layer out
 * at a time, in front of the deck, with a readout of what that band shows.
 * Each layer is two boxes: .bl sits at its depth in the deck (spread, driven every frame) and .bl-c is the visible
 * card that slides out when picked (a CSS transition), so the scroll spread never fights the pick animation.
 */
export default function Bands() {
  const bottomUp = [...bands.layers].reverse();
  return (
    <section className="bands" id="bands" aria-labelledby="bands-h">
      <div className="wrap bands-in">
        <div className="bands-copy" data-reveal>
          <h2 className="h2" id="bands-h">One scene,<br /><em>every layer.</em></h2>
          <p className="bands-lede">{bands.lede}</p>
          <ol className="bands-list" id="bands-list">
            {bands.layers.map((l, j) => (
              <li key={l.k} style={{ '--n': j } as CSSProperties}>
                <button type="button" data-k={l.k} aria-pressed="false" style={{ '--sw': l.swatch } as CSSProperties}>
                  <i />{l.name}<small>{l.kind}</small>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="bands-stage" id="bands-stage" aria-hidden="true" data-reveal>
          <div className="bands-stack" id="bands-stack">
            {bottomUp.map((l, i) => (
              <div className="bl" data-k={l.k} data-lb={l.name} key={l.k} style={{ '--i': i, '--rest': bottomUp.length - 1 - i } as CSSProperties}>
                <div className="bl-c">
                  <Image src={`${ASSET_BASE}/p/home/stack/${l.k}.webp`} alt="" width={520} height={520} sizes="(max-width: 900px) 64vw, 380px" />
                </div>
              </div>
            ))}
          </div>
          <div className="bands-read" id="bands-read">
            <span className="br-i mono"><b id="br-i">01</b> / {String(bands.layers.length).padStart(2, '0')}</span>
            <span className="br-k mono" id="br-k">{bands.layers[0].kind}</span>
            <b className="br-n" id="br-n"><i id="br-sw" style={{ background: bands.layers[0].swatch }} />{bands.layers[0].name}</b>
            <p className="br-d" id="br-d">{bands.layers[0].desc}</p>
            <span className="br-prog" id="br-prog"><i /></span>
          </div>
        </div>
      </div>
      <div className="wrap bands-cap mono"><span>{bands.caption}</span><span>NovaScope</span></div>
    </section>
  );
}
