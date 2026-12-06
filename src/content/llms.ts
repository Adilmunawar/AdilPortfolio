/**
 * Machine-readable profile for AI crawlers and search engines: /llms.txt, /llms-full.txt and /ai-profile.json.
 * Built from the same content modules the pages render, so the facts never drift from the site.
 * The route handlers are static (rendered at build time). Wording rules: docs/design-brief.md.
 */
import { SITE_URL, profile, roles, channels, sameAs, services, knowsAbout } from './profile';
import { work } from './work';
import { capabilities } from './capabilities';
import { linkedEntries, type LinkedEntry } from './llms-entries';

const abs = (href: string) => (href.startsWith('http') ? href : `${SITE_URL}${href}`);

const workLines = () =>
  work.filter((w) => w.published).map((w) => `- ${w.title} (${w.org}, ${w.status}): ${w.outcome}${w.href ? ` ${abs(w.href)}` : ''}`);

const entryLines = (items: LinkedEntry[]) => items.map((e) => `- [${e.title}](${abs(e.href)}): ${e.summary}`);

export function llmsTxt(): string {
  const { cases, notes, projects } = linkedEntries();
  return [
    `# ${profile.name}`,
    '',
    `> ${profile.headline}. ${profile.tagline}`,
    '',
    profile.description,
    '',
    '## Roles',
    ...roles.map((r) => `- ${r.title}, ${r.org}: ${r.scope}`),
    '',
    '## Pages',
    `- [Home](${SITE_URL}/): selected work, capabilities, case studies, notes and contact`,
    `- [Software and services](${SITE_URL}/software): platforms built for government, enterprise and international clients`,
    `- [NovaScope](${SITE_URL}/work/novascope): one-metre, ten-band satellite imagery for any place on Earth`,
    '',
    ...(cases.length ? ['## Case studies', ...entryLines(cases), ''] : []),
    ...(notes.length ? ['## Notes', ...entryLines(notes), ''] : []),
    ...(projects.length ? ['## Projects', ...entryLines(projects), ''] : []),
    '## Contact',
    ...channels.map((c) => `- ${c.label}: ${c.href}`),
    '',
    '## Optional',
    `- [Full profile](${SITE_URL}/llms-full.txt)`,
    `- [Structured profile](${SITE_URL}/ai-profile.json)`,
    '',
  ].join('\n');
}

export function llmsFullTxt(): string {
  const { cases, notes, projects } = linkedEntries();
  return [
    `# ${profile.name}, ${profile.headline}`,
    '',
    profile.description,
    '',
    `Location: ${profile.location.label}.`,
    '',
    '## Roles',
    ...roles.map((r) => `### ${r.title}, ${r.org}\n${r.scope}\nFocus: ${r.tags.join(', ')}.`),
    '',
    '## Selected work',
    ...workLines(),
    '',
    '## Capabilities',
    capabilities.lede,
    ...[...capabilities.intelligence, ...capabilities.platform].map((n) => `- ${n.title}: ${n.sub}`),
    '',
    '## Services',
    ...services.map((s) => `- ${s.title}: ${s.text}`),
    '',
    ...(cases.length ? ['## Case studies', ...entryLines(cases), ''] : []),
    ...(notes.length ? ['## Notes', ...entryLines(notes), ''] : []),
    ...(projects.length ? ['## Projects', ...entryLines(projects), ''] : []),
    '## Knows about',
    knowsAbout.join(', ') + '.',
    '',
    '## Profiles',
    ...sameAs.map((u) => `- ${u}`),
    '',
    '## Contact',
    ...channels.map((c) => `- ${c.label}: ${c.handle} (${c.href})`),
    '',
  ].join('\n');
}

export function aiProfile() {
  const { cases, notes, projects } = linkedEntries();
  return {
    name: profile.name,
    alternateName: profile.alternateName,
    url: SITE_URL,
    headline: profile.headline,
    description: profile.description,
    location: profile.location.label,
    image: abs(profile.image),
    roles: roles.map(({ title, org, scope }) => ({ title, organization: org, scope })),
    work: work.filter((w) => w.published).map(({ title, org, status, outcome, tags, href }) => ({
      title, organization: org, status, outcome, tags, url: href ? abs(href) : null,
    })),
    services: services.map(({ title, text }) => ({ title, description: text })),
    caseStudies: cases.map((e) => ({ ...e, href: abs(e.href) })),
    notes: notes.map((e) => ({ ...e, href: abs(e.href) })),
    projects: projects.map((e) => ({ ...e, href: abs(e.href) })),
    knowsAbout,
    sameAs,
    contact: Object.fromEntries(channels.map((c) => [c.label.toLowerCase(), c.href])),
  };
}
