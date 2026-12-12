import { certificates } from '@/content/certificates';
import { badgeGroups, badgeCount } from '@/content/badges';
import BadgeImg from './BadgeImg';
import CertWall from './proof/CertWall';
import Marquee from './Marquee';

/**
 * Proof: the certificate masonry (lazy client island, see proof/CertWall.tsx) and the badge wall: one full-width
 * drifting row per issuer, floating on the page (see Marquee).
 * The server fallback lists every certificate so the record is complete before and without JavaScript.
 */
export default function Proof() {
  return (
    <section className="sec" id="proof">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">10</span>
          <h2 className="h2 lines"><span className="ln"><span>Evidence,</span></span><span className="ln"><span><em>not adjectives.</em></span></span></h2>
          <p className="sec-lede rise d2">Every credential, in one place: certificates from MIT, the EU Space Programme, Microsoft, AWS, Google, GitHub, Anthropic and more, plus every badge earned.</p>
        </div>
        <div className="proof">
          <div className="panel creds" data-reveal>
            <h3>Verified credentials <span className="mono">{certificates.length} certificates</span></h3>
            <CertWall>
              <ul className="certlist">
                {certificates.map((c) => (
                  <li key={c.alt}><b>{c.alt}</b><span>{c.issuer}{c.issued ? ` · ${c.issued}` : ''}</span></li>
                ))}
              </ul>
            </CertWall>
          </div>
        </div>
      </div>
      <div className="bwall" data-reveal>
        <h3 className="sr">{badgeCount} badges</h3>
        <div className="mq-rows">
          {badgeGroups.map((g, i) => (
            <div className={`mq-row bdg-row rise d${Math.min(i + 1, 4)}`} data-dir={i % 2 ? 'right' : 'left'} key={g.group} role="group" aria-label={`${g.group} badges`}>
              <Marquee dir={i % 2 ? 'right' : 'left'} itemClass="bdg-li" min={16} perItem={3.2} viewClass="bdg-view" items={g.badges.map((b) => ({
                key: b.file,
                node: <span className="bdg" role="img" aria-label={b.title} data-t={b.title}><BadgeImg file={b.file} size={120} /></span>,
              }))} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
