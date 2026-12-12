import { asset } from '@/lib/asset';
/* The portrait is sliced into eight CSS strips (.sl) and revealed by a soft light; plain <img> keeps the slice geometry exact. */
/* eslint-disable @next/next/no-img-element */
import { profile, channels } from '@/content/profile';
import HeroOrbit from './hero/HeroOrbit';

const ICONS: Record<string, JSX.Element> = {
  GitHub: <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
  LinkedIn: <><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></>,
  Email: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></>,
  WhatsApp: <><path d="M3 21l1.7-4.8A9 9 0 1 1 8 19.6z" /><path d="M9 10c.5 2 2 3.5 4 4l1.2-1.2 2.3.8-.5 2c-4 .3-8.6-4.3-8.3-8.3l2-.5.8 2.3z" /></>,
};
const HERO_LINKS = ['GitHub', 'LinkedIn', 'Email', 'WhatsApp'].map((l) => channels.find((c) => c.label === l)!);
const ARROW = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

const Name = ({ front = false }) => (
  <div className={front ? 'name front' : 'name'} aria-hidden="true">
    <span className="ln"><span>Adil</span></span><span className="ln"><span>Munawar</span></span>
  </div>
);

export default function Hero() {
  return (
    <section className="hero" id="hero">
      <HeroOrbit />
      <div className="hgrid" aria-hidden="true" />
      <h1 className="sr">{profile.name}, Head of AI. {profile.tagline}</h1>
      <Name />
      <div className="stage" role="img" aria-label={`Portrait of ${profile.name}`}>
        {Array.from({ length: 8 }, (_, i) => (
          <div className="sl" key={i} style={{ '--i': i } as React.CSSProperties}>
            <div className="in"><img src={asset('/p/portrait-bw.webp')} alt="" width={898} height={1198} decoding="async" {...(i === 0 ? { fetchPriority: 'high' as const } : {})} /></div>
          </div>
        ))}
        <div className="soft" aria-hidden="true"><img src={asset('/p/portrait-duotone.webp')} alt="" width={898} height={1198} decoding="async" /></div>
      </div>
      <Name front />
      <div className="hcopy">
        <p className="lead">Production AI for satellite imagery, <span>and the platforms that put it to work.</span></p>
        <div className="cta">
          <a className="btn btn-primary" href="#work">View selected work {ARROW}</a>
          <a className="btn btn-ghost" href="#zenith">Ask my AI</a>
        </div>
        <div className="hsoc" aria-label="Profiles">
          {HERO_LINKS.map((c) => (
            <a key={c.label} href={c.href} aria-label={c.label} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[c.label]}</svg>
            </a>
          ))}
        </div>
      </div>
      <div className="hmeta mono enter" style={{ animationDelay: '.45s' }}>
        <span>{profile.location.label} · <b id="clock">--:--</b> PKT</span>
        <span className="cue">Scroll <i /></span>
      </div>
      <span id="measure" aria-hidden="true">Munawar</span>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <filter id="ringsoft" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grown" /><feComposite in="grown" in2="SourceAlpha" operator="out" result="edge" />
          <feFlood floodColor="#C3CDDD" /><feComposite in2="edge" operator="in" />
        </filter>
        <filter id="ringdark" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grown" /><feComposite in="grown" in2="SourceAlpha" operator="out" result="edge" />
          <feFlood floodColor="#2A3A5C" /><feComposite in2="edge" operator="in" />
        </filter>
        <filter id="ring" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.1" result="grown" /><feComposite in="grown" in2="SourceAlpha" operator="out" result="edge" />
          <feFlood floodColor="#1F5EFF" /><feComposite in2="edge" operator="in" />
        </filter>
      </svg>
    </section>
  );
}
