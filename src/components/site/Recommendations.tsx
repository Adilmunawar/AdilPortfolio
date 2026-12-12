import { ASSET_BASE } from '@/lib/asset';
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { recommendations } from '@/content/recommendations';

/** Each word of a quote as its own span (for the word-by-word entrance); spacing stays plain text. Screen readers
 * get the quote whole from a .sr copy, so they never stop on every word. */
const words = (text: string) =>
  text.trim().split(/\s+/).flatMap((w, i) => [
    ...(i ? [' '] : []),
    <span className="qw" key={i} style={{ '--w': Math.min(i, 48) } as CSSProperties}>{w}</span>,
  ]);

/**
 * In their words: six recommendations, one at a time. All quotes are in the server HTML; fx/recommendations.ts
 * adds previous/next, swipe and arrow keys. Without JavaScript every quote is shown as a stacked list.
 * Quotes share one grid cell (no height jump between slides); each word is its own span so the active quote can
 * rise in word by word, and slides travel in the direction of navigation (motion-home-b.css).
 */
export default function Recommendations() {
  const total = recommendations.length;
  return (
    <section className="sec" id="recommendations" style={{ paddingTop: 0 }} aria-labelledby="recs-h">
      <div className="wrap recs" data-reveal>
        <div>
          <span className="sr" id="recs-h">In their words</span>
          <div className="qnav">
            <button id="qprev" type="button" aria-label="Previous recommendation" aria-controls="quotes"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 12H5M11 5l-7 7 7 7" /></svg></button>
            <button id="qnext" type="button" aria-label="Next recommendation" aria-controls="quotes"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg></button>
            <span className="mono" id="qcount" aria-live="polite" style={{ color: 'var(--faint)' }}>1 / {total}</span>
          </div>
        </div>
        <div className="qwrap rise" id="quotes" aria-roledescription="carousel" aria-label="Recommendations">
          {recommendations.map((r, j) => (
            <figure key={r.name} className={j ? 'quote' : 'quote on'} aria-roledescription="slide" aria-label={`${j + 1} of ${total}`}>
              <blockquote><span className="sr">{r.quote}</span><span aria-hidden="true">{words(r.quote)}</span></blockquote>
              <figcaption className="who">
                <span className="av" aria-hidden="true">
                  {r.photo ? <Image src={`${ASSET_BASE}/p/home/people/${r.photo}.webp`} alt="" width={64} height={64} sizes="64px" loading="lazy" /> : r.initials}
                </span>
                <span><strong>{r.name}</strong><span>{r.role}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
