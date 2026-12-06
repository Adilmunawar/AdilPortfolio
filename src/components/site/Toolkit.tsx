/* eslint-disable @next/next/no-img-element -- small third-party SVG logos, as on the original site */
import type { CSSProperties } from 'react';
import { toolkit, type ToolRow } from '@/content/capabilities';

/**
 * Toolkit: rows that drift left and right in turn, like the original LogoLoop, but in pure CSS.
 * Each row renders its sequence twice and the track slides by exactly one copy, so the loop is seamless.
 * The second copy is aria-hidden; the loop pauses on hover, off screen (core.ts `paused`) and for reduced motion.
 */
function Seq({ row, hidden }: { row: ToolRow; hidden?: boolean }) {
  return (
    <ul className="tk-seq" aria-hidden={hidden || undefined}>
      {row.logos?.map((l) => (
        <li className="tk-chip" key={l.alt}>
          <img src={l.src} alt={hidden ? '' : l.alt} width={30} height={30} decoding="async" className={l.inv ? 'inv' : undefined} />
          <span>{l.alt}</span>
        </li>
      ))}
      {row.names?.map((n) => (
        <li className="tk-name" key={n}><i aria-hidden="true" />{n}</li>
      ))}
    </ul>
  );
}

export default function Toolkit() {
  return (
    <section className="sec" id="toolkit" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="tk-head" data-reveal>
          <div className="sec-label mono"><span className="n">TK</span><span>{toolkit.label}</span></div>
          <p>{toolkit.lede}</p>
        </div>
      </div>
      <div className="tk-rows" data-reveal>
        {toolkit.rows.map((row, i) => {
          const count = (row.logos?.length ?? 0) + (row.names?.length ?? 0);
          const style = { '--tk-dur': `${Math.round(count * (row.names ? 3.2 : 4.4))}s` } as CSSProperties;
          return (
            <div className={`tk-row rise d${Math.min(i + 1, 4)}`} key={row.title} aria-label={`${row.title} tools`} role="group">
              <h3 className="tk-title mono">{row.title}</h3>
              <div className="tk-view">
                <div className={row.dir === 'right' ? 'tk-track rev' : 'tk-track'} style={style}>
                  <Seq row={row} />
                  <Seq row={row} hidden />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
