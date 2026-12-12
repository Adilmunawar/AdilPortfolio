import type { Metadata } from 'next';
import Script from 'next/script';
import { Inter, IBM_Plex_Mono, Jost } from 'next/font/google';
import ZenithAssistant from '@/components/Zenith/ZenithAssistant';
import ChunkReload from '@/components/ChunkReload';
import { SITE_URL, profile, roles, sameAs, services, knowsAbout } from '@/content/profile';
import '@/app/globals.css';
import '@/app/site.css';
import '@/app/css/work.css';
import '@/app/css/capabilities.css';
import '@/app/css/articles.css';
import '@/app/css/proof.css';
import '@/app/css/services.css';
import '@/app/css/hero-motion.css';
import '@/app/css/motion-home-a.css';
import '@/app/css/motion-home-b.css';
import '@/app/css/reader-motion.css';

const sans = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' });
const display = Jost({ subsets: ['latin'], weight: ['800'], variable: '--font-display', display: 'swap' });

const TITLE = `${profile.name}, ${profile.headline}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: '/' },
  title: { default: TITLE, template: `%s | ${profile.name}` },
  description: profile.description,
  keywords: [profile.name, 'Head of AI', 'AOS Group', 'NovaScope', 'Zaraat Dost', 'Nexus Orbits', 'Earth observation', 'satellite imagery', 'crop classification', 'production machine learning', 'agentic AI', 'MCP', 'Lahore'],
  authors: [{ name: profile.name, url: SITE_URL }],
  creator: profile.name,
  publisher: profile.name,
  category: 'technology',
  openGraph: {
    type: 'profile',
    locale: 'en_US',
    url: SITE_URL,
    title: TITLE,
    description: profile.description,
    siteName: `${profile.name} Portfolio`,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: profile.name }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: { apple: '/apple-touch-icon.png' }, // favicon comes from src/app/favicon.ico (listing it again made browsers fetch it twice)
  twitter: { card: 'summary_large_image', title: TITLE, description: profile.tagline, images: [`${SITE_URL}/og-image.png`] },
  other: { 'ai-content': `${SITE_URL}/llms.txt` },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: `${profile.name} Portfolio`,
      inLanguage: 'en',
      about: { '@id': `${SITE_URL}/#person` },
      publisher: { '@id': `${SITE_URL}/#person` },
    },
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: profile.name,
      alternateName: profile.alternateName,
      url: SITE_URL,
      image: `${SITE_URL}${profile.image}`,
      email: `mailto:${profile.email}`,
      jobTitle: roles.map((r) => `${r.title}, ${r.org}`),
      worksFor: roles.map((r) => ({ '@type': 'Organization', name: r.org })),
      address: { '@type': 'PostalAddress', addressLocality: profile.location.city, addressRegion: profile.location.region, addressCountry: profile.location.country },
      sameAs,
      knowsAbout,
      description: profile.description,
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'AI, geospatial and full-scale software services',
        itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, description: s.text } })),
      },
      subjectOf: [
        { '@type': 'CreativeWork', name: 'llms.txt', url: `${SITE_URL}/llms.txt`, encodingFormat: 'text/markdown' },
        { '@type': 'CreativeWork', name: 'llms-full.txt', url: `${SITE_URL}/llms-full.txt`, encodingFormat: 'text/markdown' },
        { '@type': 'Dataset', name: 'ai-profile.json', url: `${SITE_URL}/ai-profile.json`, encodingFormat: 'application/json' },
      ],
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable} ${display.variable}`}>
      <head>
        {/* Marks JS-enabled documents so scroll-reveal styles never hide content from crawlers or failed scripts. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {/* Images and tool logos come from jsDelivr (see next.config.js): open the connection early. */}
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
      </head>
      <body>
        {children}
        <ZenithAssistant />
        <ChunkReload />
        <Script strategy="lazyOnload" src="https://www.googletagmanager.com/gtag/js?id=G-8L6JGGFF0R" />
        <Script id="google-analytics" strategy="lazyOnload">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-8L6JGGFF0R');
          `}
        </Script>
      </body>
    </html>
  );
}
