import type { Metadata } from 'next';
import SoftwareMarkup from '@/components/pages/software/SoftwareMarkup';
import SoftwareFX from '@/components/pages/software/SoftwareFX';
import { SITE_URL, profile } from '@/content/profile';
import '@/app/css/software.css';

const TITLE = 'Enterprise and client software';
const DESCRIPTION =
  'Software that institutions run on: land records for a provincial authority, operations for a multi-mill agribusiness, a Government of Sindh livestock and fisheries platform, and products for international clients. Built, optimised and kept fast under real load.';
const URL = `${SITE_URL}/software`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/software' },
  twitter: { card: 'summary_large_image', title: `${TITLE} | ${profile.name}`, description: DESCRIPTION, images: [`${SITE_URL}/og-image.png`] },
  openGraph: {
    type: 'website',
    url: URL,
    title: `${TITLE} | ${profile.name}`,
    description: DESCRIPTION,
    siteName: `${profile.name} Portfolio`,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: profile.name }],
  },
};

const SYSTEMS = [
  { name: 'Land records platform, Punjab Land Records Authority', description: 'Database optimisation that lowers response latency and server load for the land record digitisation programme, delivered through AOS.' },
  { name: 'AdiARC and Pulse', description: 'Internal operations suite for records digitisation, with a bulk upload system that moves scanned registers into the provincial eRecord portal.' },
  { name: 'Zaraat Dost multi-mill platform', description: 'Survey, satellite, harvest and finance views from the mill down to the parcel, with 1 metre imagery served as map tiles.' },
  { name: 'LAMIS, Government of Sindh', description: 'Role-based portal, offline-first field app and API for the Livestock and Fisheries Department.' },
  { name: 'International recruitment marketplace', description: 'Core platform stabilised, rebuilt and deployed to Azure in a fixed two-week programme.' },
];

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  '@id': `${URL}#page`,
  url: URL,
  name: `${TITLE} | ${profile.name}`,
  description: DESCRIPTION,
  inLanguage: 'en',
  isPartOf: { '@id': `${SITE_URL}/#website` },
  author: { '@id': `${SITE_URL}/#person` },
  mainEntity: {
    '@type': 'ItemList',
    name: 'Systems',
    numberOfItems: SYSTEMS.length,
    itemListElement: SYSTEMS.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'SoftwareApplication', name: s.name, description: s.description, applicationCategory: 'BusinessApplication' },
    })),
  },
};

export default function SoftwarePage() {
  return (
    <div className="xs-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SoftwareMarkup />
      <SoftwareFX />
    </div>
  );
}
