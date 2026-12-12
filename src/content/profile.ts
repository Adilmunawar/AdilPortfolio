import { asset } from '@/lib/asset';
/**
 * Single source of truth for who Adil is and how to reach him.
 * Read by the layout (metadata + JSON-LD), the home page, the llms and ai-profile routes (src/content/llms.ts)
 * and Zenith. Public wording rules: no data-source or model-architecture names, no
 * education, no India projects. See docs/design-brief.md.
 */
export const SITE_URL = 'https://adilmunawar.vercel.app';

export const profile = {
  name: 'Adil Munawar',
  alternateName: ['AdilMunawarX'],
  headline: 'Head of AI at AOS Group',
  tagline: 'Production AI for satellite imagery, and the platforms that put it to work.',
  description:
    'Adil Munawar is Head of AI at AOS Group, where he leads the team behind Earth-observation models, production ML platforms and agentic systems. He co-founded NovaScope, which delivers one-metre, ten-band satellite imagery for any place on Earth, leads AI at Zaraat Dost for sugar mills, and is project lead at Nexus Orbits Pakistan, building full-scale software for clients at home and abroad.',
  location: { city: 'Lahore', region: 'Punjab', country: 'PK', label: 'Lahore, Pakistan' },
  email: 'adilmunawarx@gmail.com',
  whatsapp: { label: '+92 324 4965220', href: 'https://wa.me/923244965220' },
  image: asset('/p/portrait-color.webp'),
} as const;

export type Role = { title: string; org: string; since?: string; scope: string; tags: string[]; primary?: boolean };

export const roles: Role[] = [
  { title: 'Head of AI', org: 'AOS Group', since: 'Since Nov 2026', primary: true,
    scope: 'I set the AI direction for the group and lead the team that builds it: Earth-observation models, production ML platforms and the agents that run on top of them.',
    tags: ['AI strategy', 'Team leadership', 'Production ML', 'Earth observation'] },
  { title: 'AI lead', org: 'Zaraat Dost', since: 'AOS Group',
    scope: 'Agri intelligence for sugar mills: season-wide cane maps, weekly harvest monitoring and field boundaries across 21,400 km² of catchments.',
    tags: ['Crop mapping', 'Harvest monitoring', 'GIS'] },
  { title: 'Co-founder', org: 'NovaScope', since: 'Founding team',
    scope: 'One-metre, ten-band satellite imagery for any place on Earth. I own the product, the imaging models and the platform that delivers them.',
    tags: ['Super resolution', 'Product', 'Platform'] },
  { title: 'Project lead', org: 'Nexus Orbits Pakistan', since: 'Studio',
    scope: 'Full-scale software for clients at home and abroad: platforms, dashboards, field apps, cloud and security, from first plan to handover.',
    tags: ['Client delivery', 'Architecture', 'Cloud'] },
];

export const channels = [
  { label: 'Email', handle: profile.email, href: `mailto:${profile.email}` },
  { label: 'WhatsApp', handle: profile.whatsapp.label, href: profile.whatsapp.href },
  { label: 'LinkedIn', handle: 'linkedin.com/in/adilmunawar', href: 'https://linkedin.com/in/adilmunawar' },
  { label: 'GitHub', handle: 'github.com/adilmunawar', href: 'https://github.com/adilmunawar' },
  { label: 'Telegram', handle: '@adilmunawar', href: 'https://t.me/adilmunawar' },
  { label: 'Instagram', handle: '@adilmunawarx', href: 'https://instagram.com/adilmunawarx' },
] as const;

/** Profiles listed in JSON-LD sameAs. Personal and gaming accounts are left out on purpose (decision pending with the owner). */
export const sameAs = [
  'https://github.com/AdilMunawar',
  'https://www.linkedin.com/in/adilmunawar/',
  'https://leetcode.com/u/AdilMunawar/',
  'https://x.com/adilmunawarx',
  'https://dev.to/adilmunawar',
  'https://www.instagram.com/adilmunawarx/',
];

export const services = [
  { id: 'ml', title: 'Machine learning and remote sensing', text: 'Field and crop maps from satellite imagery, delivered as models your team can run, with an honest evaluation.' },
  { id: 'rag', title: 'RAG and agentic systems', text: 'Language-model systems grounded in your documents and APIs, with MCP tool servers, guardrails and cost controls.' },
  { id: 'prod', title: 'Full-stack products', text: 'Web products, dashboards and internal tools that put models and maps in front of the people who use them.' },
  { id: 'data', title: 'Data and cloud engineering', text: 'Pipelines from raw imagery and tables to queryable, monitored data, with scheduled jobs and run logs.' },
  { id: 'mob', title: 'Mobile and offline apps', text: 'Field apps that keep working without a signal and sync when they can.' },
  { id: 'ops', title: 'Cloud and DevOps', text: 'Containers, CI and repeatable deploys, on cloud or owned hardware.' },
  { id: 'sec', title: 'Security and access', text: 'Role-based access, audit trails and hardening, so private data stays private.' },
  { id: 'perf', title: 'Databases and performance', text: 'Query tuning that lowers latency and server load as data keeps growing.' },
] as const;

export const knowsAbout = [
  'Earth observation', 'Remote sensing', 'Satellite image super resolution', 'Crop classification', 'Field boundary delineation',
  'Production machine learning', 'MLOps', 'Retrieval-augmented generation', 'Model Context Protocol', 'Agentic AI',
  'PyTorch', 'GDAL', 'PostGIS', 'QGIS', 'Google Earth Engine', 'Next.js', 'TypeScript', 'PostgreSQL', '.NET', 'Docker', 'Azure',
];
