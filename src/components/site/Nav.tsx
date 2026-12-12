/**
 * Fixed top bar and the mobile sheet. Solid-on-scroll and the sheet toggle live in fx/core.ts; fx/nav.ts adds the
 * active-section indicator (one bar moved by transform) and hides the bar on scroll down, back on scroll up.
 */
const LINKS: [string, string][] = [
  ['#work', 'Work'], ['#capabilities', 'Capabilities'], ['#zenith', 'Ask my AI'], ['#services', 'Services'],
  ['#cases', 'Case studies'], ['#proof', 'Proof'], ['#notes', 'Notes'],
];
const SHEET: [string, string][] = [
  ['#work', 'Work'], ['#capabilities', 'Capabilities'], ['#services', 'Services'], ['#cases', 'Case studies'], ['#projects', 'Projects'],
  ['#zenith', 'Ask my AI'], ['#proof', 'Proof'], ['#notes', 'Notes'], ['#contact', 'Contact'],
];

export default function Nav() {
  return (
    <>
      <header className="top" id="top">
        <div className="in">
          <a className="brand" href="#hero"><i />Adil Munawar</a>
          <nav aria-label="Primary">
            <ul>{LINKS.map(([href, label]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
            <i className="nav-ind" aria-hidden="true" />
          </nav>
          <a className="btn btn-ghost" href="#contact">Start a conversation</a>
          <button className="menu-btn" id="menu-btn" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sheet">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
          </button>
        </div>
      </header>
      <div className="sheet" id="sheet" aria-hidden="true">
        {SHEET.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </div>
    </>
  );
}
