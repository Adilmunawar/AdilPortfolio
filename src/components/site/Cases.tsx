import Link from 'next/link';
import type { CSSProperties } from 'react';
import LazyCover from './articles/LazyCover';
import { caseHref, homeCases } from './articles/data';

/** Entrance stagger by column: the two featured cards share a row, then rows of three. */
const stagger = (i: number) => ({ '--rd': `${((i < 2 ? i : (i - 2) % 3) * 0.09).toFixed(2)}s` } as CSSProperties);

const BookIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M4 5h7a3 3 0 0 1 3 3v11a2 2 0 0 0-2-2H4zM20 5h-6" />
  </svg>
);
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 5l7 7-7 7" />
  </svg>
);

/**
 * Case studies: eight white cards (two featured) linking to /case-studies/<slug>. Server-rendered; each cover is a
 * LazyCover that imports its own module near the viewport and animates while on screen. Each card reveals on its own
 * ([data-reveal], core.ts): it rises, a curtain wipes off the cover and the copy follows. Hover depth (tilt, cover
 * parallax) is fx/cards.ts; the lift, shadow and sheen sweep are CSS (motion-home-b.css).
 */
export default function Cases() {
  const cards = homeCases();
  return (
    <section className="sec" id="cases" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">07</span>
          <h2 className="h2 lines">
            <span className="ln"><span>How the work</span></span>
            <span className="ln"><span><em>actually ships.</em></span></span>
          </h2>
          <p className="sec-lede rise d2">Long-form write-ups of the decisions behind the systems: what we tried, what failed and what made it to production.</p>
        </div>
        <div className="cases">
          {cards.map((c, i) => (
            <Link key={c.slug} href={caseHref(c.slug)} prefetch={false} className={`case${c.featured ? ' feat' : ''}`} data-reveal style={stagger(i)}>
              <div className="cv cvx" aria-hidden="true">
                <LazyCover cover={c.cover} title={c.title} />
                <span className="cv-sheen" />
              </div>
              <div className="body">
                <div className="cs-k mono"><BookIcon />Case study {String(i + 1).padStart(2, '0')}</div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <div className="meta mono">
                  {c.meta.flatMap((m, j) => [
                    ...(j ? [<span key={`dot-${m}`} aria-hidden="true">·</span>] : []),
                    <span key={m}>{m}</span>,
                  ])}
                </div>
                <span className="arrow-link">Read case study <Arrow /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
