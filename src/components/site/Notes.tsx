import Link from 'next/link';
import LazyCover from './articles/LazyCover';
import { homeNotes, noteHref } from './articles/data';

const delay = (i: number) => (i % 3 ? ` d${i % 3}` : '');

/**
 * Notes: thirteen cards (first and last wide), each with its live cover always visible, linking to /notes/<slug>.
 * Server-rendered; covers mount through LazyCover near the viewport and animate only while on screen.
 */
export default function Notes() {
  const cards = homeNotes();
  return (
    <section className="sec" id="notes" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">12</span>
          <div className="sec-label mono"><span className="n">12</span><span>Notes</span></div>
          <h2 className="h2 lines">
            <span className="ln"><span>Research and</span></span>
            <span className="ln"><span><em>engineering notes.</em></span></span>
          </h2>
          <p className="sec-lede rise d2">Written while building: inference, retrieval, segmentation, agents and the security work underneath.</p>
        </div>
        <div className="nlist" data-reveal>
          {cards.map((n, i) => (
            <Link
              key={n.slug}
              href={noteHref(n.slug)}
              prefetch={false}
              className={`ncard${i === 0 || i === cards.length - 1 ? ' wide' : ''} rise${delay(i)}`}
            >
              <div className="cv cvx" aria-hidden="true">
                <LazyCover cover={n.cover} title={n.title} />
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
