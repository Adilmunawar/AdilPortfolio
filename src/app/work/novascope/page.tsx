import { asset } from '@/lib/asset';
import type { Metadata } from 'next';
import NovaScopeMarkup from '@/components/pages/novascope/NovaScopeMarkup';
import NovaScopeFX from '@/components/pages/novascope/NovaScopeFX';
import { SITE_URL, profile } from '@/content/profile';
import '@/app/css/novascope.css';

const TITLE = 'NovaScope case study';
const DESCRIPTION =
  'NovaScope: 1 metre, 10-band super resolution satellite imagery for any place on Earth and any date since 2017, read across mining sites, spectral indices and near infrared monitoring.';
const URL = `${SITE_URL}/work/novascope`;
const IMAGE = `${SITE_URL}/p/novascope/mine-kalgoorlie-tci.webp`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/work/novascope' },
  twitter: { card: 'summary_large_image', title: `${TITLE} | ${profile.name}`, description: DESCRIPTION, images: [IMAGE] },
  openGraph: {
    type: 'article',
    url: URL,
    title: `${TITLE} | ${profile.name}`,
    description: DESCRIPTION,
    siteName: `${profile.name} Portfolio`,
    images: [{ url: asset('/p/novascope/mine-kalgoorlie-tci.webp'), width: 720, height: 666, alt: 'Super Pit gold mine, Kalgoorlie, Australia, in true colour on the 1 metre grid' }],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  '@id': `${URL}#article`,
  url: URL,
  mainEntityOfPage: URL,
  headline: 'NovaScope: reading the ground at one metre',
  description: DESCRIPTION,
  image: IMAGE,
  inLanguage: 'en',
  author: { '@id': `${SITE_URL}/#person`, '@type': 'Person', name: profile.name, url: SITE_URL },
  publisher: { '@id': `${SITE_URL}/#person` },
  isPartOf: { '@id': `${SITE_URL}/#website` },
  about: {
    '@type': 'CreativeWork',
    name: 'NovaScope',
    url: 'https://novascope.uk',
    description: 'Super resolution imagery service: analysis-ready 1 metre products across ten spectral bands, for any place on Earth and any date since 2017.',
    creator: { '@type': 'Organization', name: 'AOS Tech' },
  },
};

export default function NovaScopePage() {
  return (
    <div className="xn-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <NovaScopeMarkup />
      <NovaScopeFX />
    </div>
  );
}
