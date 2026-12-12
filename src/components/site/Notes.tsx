import Link from 'next/link';
import type { CSSProperties } from 'react';
import LazyCover from './articles/LazyCover';
import { homeNotes, noteHref } from './articles/data';

/** Entrance stagger by column: the first note is a full-width row, then rows of three. */
const stagger = (i: number) => ({ '--rd': `${(i ? ((i - 1) % 3) * 0.09 : 0).toFixed(2)}s` } as CSSProperties);

/**
 * Notes: thirteen cards (the first as a full-width feature row, then an even grid), each with its live cover always visible, linking to /notes/<slug>.
 * Server-rendered; covers mount through LazyCover near the viewport and animate only while on screen. Cards reveal one by
 * one ([data-reveal]); hover depth is fx/cards.ts, with the CSS lift and sheen as the baseline (motion-home-b.css).
 */
export default function Notes() {
  const cards = homeNotes();
  return (
    <section className="sec" id="notes" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">12</span>
          <h2 className="h2 lines">
            <span className="ln"><span>Research and</span></span>
            <span className="ln"><span><em>engineering notes.</em></span></span>
          </h2>
          <p className="sec-lede rise d2">Written while building: inference, retrieval, segmentation, agents and the security work underneath.</p>
        </div>
        <div className="nlist">
          {cards.map((n, i) => (
            <Link
              key={n.slug}
              href={noteHref(n.slug)}
              prefetch={false}
              className={`ncard${i === 0 ? ' wide' : ''}`}
              data-reveal
              style={stagger(i)}
            >
              <div className="cv cvx" aria-hidden="true">
                <LazyCover cover={n.cover} title={n.title} />
                <span className="cv-sheen" />
              </div>
              <div className="nb">
                <span className="n mono">Note {String(i + 1).padStart(2, '0')}</span>
                <b>{n.title}</b>
                <p>{n.text}</p>
                <span className="tg">{n.tags.map((t) => <span className="chip" key={t}>{t}</span>)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
