import Image from 'next/image';
import { recommendations } from '@/content/recommendations';

/**
 * In their words: six recommendations, one at a time. All quotes are in the server HTML; fx/recommendations.ts
 * adds previous/next, swipe and arrow keys. Without JavaScript every quote is shown as a stacked list.
 */
export default function Recommendations() {
  const total = recommendations.length;
  return (
    <section className="sec" id="recommendations" style={{ paddingTop: 0 }} aria-labelledby="recs-h">
      <div className="wrap recs" data-reveal>
        <div>
          <div className="sec-label mono" style={{ marginBottom: 24 }}><span className="n">11</span><span id="recs-h">In their words</span></div>
          <div className="qnav">
            <button id="qprev" type="button" aria-label="Previous recommendation" aria-controls="quotes"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 12H5M11 5l-7 7 7 7" /></svg></button>
            <button id="qnext" type="button" aria-label="Next recommendation" aria-controls="quotes"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg></button>
            <span className="mono" id="qcount" aria-live="polite" style={{ color: 'var(--faint)' }}>1 / {total}</span>
          </div>
        </div>
        <div className="qwrap rise" id="quotes" aria-roledescription="carousel" aria-label="Recommendations">
          {recommendations.map((r, j) => (
            <figure key={r.name} className={j ? 'quote' : 'quote on'} aria-roledescription="slide" aria-label={`${j + 1} of ${total}`}>
              <blockquote>{r.quote}</blockquote>
              <figcaption className="who">
                <span className="av" aria-hidden="true">
                  {r.photo ? <Image src={`/p/home/people/${r.photo}.webp`} alt="" width={64} height={64} sizes="64px" loading="lazy" /> : r.initials}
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
