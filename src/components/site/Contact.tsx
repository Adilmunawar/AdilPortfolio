import type { CSSProperties } from 'react';
import { profile, channels } from '@/content/profile';

const ARROW = <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

const SOLUTIONS = ['Solution architecture', 'Earth-observation AI', 'Production ML', 'Enterprise platforms', 'Dashboards', 'Mobile and offline apps', 'Cloud and DevOps', 'Security', 'Agents and MCP', 'Databases and performance', 'APIs and integrations'];

const SITE: [string, string][] = [['#work', 'Work'], ['#capabilities', 'Capabilities'], ['#services', 'Services'], ['#cases', 'Case studies'], ['#projects', 'Projects'], ['#notes', 'Notes']];
const MACHINES: [string, string][] = [['/llms.txt', 'llms.txt'], ['/ai-profile.json', 'ai-profile.json'], ['/software', 'Software and services'], ['/work/novascope', 'NovaScope case study']];

const ext = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {});
const channel = (label: string) => channels.find((c) => c.label === label)!;
const BUTTONS = ['GitHub', 'LinkedIn', 'WhatsApp', 'Telegram', 'Instagram'].map(channel);
const CONNECT = ['GitHub', 'LinkedIn', 'Email', 'WhatsApp', 'Telegram', 'Instagram'].map(channel);

/**
 * Contact and footer. The "© 2026" string below is rewritten every January by .github/workflows/update-year.yml.
 * Behaviour (magnetic email button with a fill that grows from the pointer, a soft glow that follows the pointer
 * across the section, copy email) lives in fx/contact.ts; every link works without it. The solution chips and the
 * footer columns reveal on their own; footer links draw their underline on hover (motion-home-b.css).
 */
export default function Contact() {
  return (
    <section className="contact ink-sec" id="contact" aria-labelledby="contact-h">
      <span className="c-glow" aria-hidden="true" />
      <div className="wrap" data-reveal>
        <h2 className="huge lines" id="contact-h">
          <span className="ln"><span>Bring the whole</span></span><span className="ln"><span>system.</span></span>
          <span className="ln"><span><em>We architect it</em></span></span><span className="ln"><span><em>end to end.</em></span></span>
        </h2>
        <div className="crow rise d2">
          <a className="mag" id="mag" href={`mailto:${profile.email}`}><span>{profile.email}</span>{ARROW}</a>
          <div className="links">
            {BUTTONS.map((c) => <a key={c.label} className="btn btn-ghost" href={c.href} {...ext(c.href)}>{c.label}</a>)}
            <button className="btn btn-ghost" type="button" id="copymail" data-email={profile.email}>Copy email</button>
            <a className="btn btn-ghost" href="#zenith">Ask Zenith</a>
          </div>
        </div>
        <div className="fsol" data-reveal>
          <p className="fs-big">We create <em>full-scale solutions.</em></p>
          <p className="fs-sub">Not only imagery. Full-scale architectures: AI and data pipelines, platforms, dashboards, mobile apps, cloud and security, designed, built and run as one system.</p>
          <ul className="fs-list mono">{SOLUTIONS.map((s, i) => <li key={s} style={{ '--i': i } as CSSProperties}>{s}</li>)}</ul>
        </div>
        <div className="fcols" data-reveal>
          <div><span className="mono">Site</span>{SITE.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</div>
          <div><span className="mono">Connect</span>{CONNECT.map((c) => <a key={c.label} href={c.href} {...ext(c.href)}>{c.label}</a>)}</div>
          <div><span className="mono">For machines</span>{MACHINES.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</div>
        </div>
        <footer className="foot mono">
          <span>© 2026 {profile.name} · {profile.headline} · {profile.location.label}</span>
          <span><a href="/llms.txt">llms.txt</a> · <a href="/ai-profile.json">ai-profile.json</a></span>
        </footer>
      </div>
    </section>
  );
}
