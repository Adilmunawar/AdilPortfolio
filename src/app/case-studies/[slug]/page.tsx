import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudyCover } from '@/components/covers/CaseStudyCover';
import ArticleShell from '@/components/site/articles/ArticleShell';
import { CASE_CARDS, caseHref, getCase, metaDescription, publishedCases } from '@/components/site/articles/data';
import { SITE_URL, profile } from '@/content/profile';

/** One static page per published case study. Unpublished slugs are never built and 404. */

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedCases().map((c) => ({ slug: c.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const c = getCase(params.slug);
  if (!c) return {};
  const description = metaDescription(c.excerpt);
  const path = caseHref(c.slug);
  return {
    title: c.title,
    description,
    keywords: c.techStack,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}${path}`,
      title: `${c.title} | ${profile.name}`,
      description,
      siteName: `${profile.name} Portfolio`,
      authors: [SITE_URL],
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: c.title }],
    },
    twitter: { card: 'summary_large_image', title: c.title, description, images: [`${SITE_URL}/og-image.png`] },
  };
}

/** Next case study in home-page order, wrapping around; published items only. */
function nextCase(slug: string) {
  const order = CASE_CARDS.map((k) => k.slug).filter((s) => getCase(s));
  const extra = publishedCases().map((c) => c.slug).filter((s) => !order.includes(s));
  const all = [...order, ...extra];
  const i = all.indexOf(slug);
  const nextSlug = all.length > 1 && i >= 0 ? all[(i + 1) % all.length] : undefined;
  const n = nextSlug ? getCase(nextSlug) : undefined;
  return n ? { href: caseHref(n.slug), title: CASE_CARDS.find((k) => k.slug === n.slug)?.title ?? n.title } : undefined;
}

export default function CaseStudyPage({ params }: { params: { slug: string } }) {
  const c = getCase(params.slug);
  if (!c) notFound();
  return (
    <ArticleShell
      kind="case"
      path={caseHref(c.slug)}
      title={c.title}
      excerpt={c.excerpt}
      tags={c.techStack}
      content={c.content}
      challenge={c.challenge}
      solution={c.solution}
      cover={<CaseStudyCover cover={c.cover} title={c.title} className="rd-cover-svg" />}
      next={nextCase(c.slug)}
    />
  );
}
