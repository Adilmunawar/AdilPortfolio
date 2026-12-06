import { certificates } from '@/content/certificates';
import { badgeGroups, badgeCount } from '@/content/badges';
import BadgeImg from './BadgeImg';
import CertWall from './proof/CertWall';

/**
 * Proof: the certificate masonry (lazy client island, see proof/CertWall.tsx) and the badge wall (static).
 * The server fallback lists every certificate so the record is complete before and without JavaScript.
 */
export default function Proof() {
  let n = 0;
  return (
    <section className="sec" id="proof">
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">10</span>
          <div className="sec-label mono"><span className="n">10</span><span>Proof</span></div>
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
          <div className="bwall panel" data-reveal>
            <h3>Badges <span className="mono">{badgeCount} badges</span></h3>
            <div className="bgroups">
              {badgeGroups.map((g) => (
                <div className="bgrp" key={g.group}>
                  <h4>{g.group}<span>{g.badges.length}</span></h4>
                  <div className="btiles">
                    {g.badges.map((b) => (
                      <span key={b.file} className="bdg" tabIndex={0} role="img" aria-label={b.title} data-t={b.title} style={{ ['--d' as string]: `${(n++ * 0.03).toFixed(2)}s` }}>
                        <BadgeImg file={b.file} size={64} />
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
