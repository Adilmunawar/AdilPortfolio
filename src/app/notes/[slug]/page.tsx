import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NoteCover } from '@/components/covers/NoteCover';
import ArticleShell from '@/components/site/articles/ArticleShell';
import { NOTE_CARDS, getNote, metaDescription, noteHref, publishedNotes } from '@/components/site/articles/data';
import { SITE_URL, profile } from '@/content/profile';

/** One static page per published note. Unpublished slugs are never built and 404. */

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedNotes().map((n) => ({ slug: n.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const n = getNote(params.slug);
  if (!n) return {};
  const description = metaDescription(n.excerpt);
  const path = noteHref(n.slug);
  return {
    title: n.title,
    description,
    keywords: n.tags,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: `${SITE_URL}${path}`,
      title: `${n.title} | ${profile.name}`,
      description,
      siteName: `${profile.name} Portfolio`,
      authors: [SITE_URL],
      tags: n.tags,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: n.title }],
    },
    twitter: { card: 'summary_large_image', title: n.title, description, images: [`${SITE_URL}/og-image.png`] },
  };
}

/** Next note in home-page order, wrapping around; published items only. */
function nextNote(slug: string) {
  const order = NOTE_CARDS.map((k) => k.slug).filter((s) => getNote(s));
  const extra = publishedNotes().map((n) => n.slug).filter((s) => !order.includes(s));
  const all = [...order, ...extra];
  const i = all.indexOf(slug);
  const nextSlug = all.length > 1 && i >= 0 ? all[(i + 1) % all.length] : undefined;
  const n = nextSlug ? getNote(nextSlug) : undefined;
  return n ? { href: noteHref(n.slug), title: NOTE_CARDS.find((k) => k.slug === n.slug)?.title ?? n.title } : undefined;
}

export default function NotePage({ params }: { params: { slug: string } }) {
  const n = getNote(params.slug);
  if (!n) notFound();
  return (
    <ArticleShell
      kind="note"
      path={noteHref(n.slug)}
      title={n.title}
      excerpt={n.excerpt}
      tags={n.tags}
      content={n.content}
      cover={<NoteCover cover={n.cover} title={n.title} className="rd-cover-svg" />}
      next={nextNote(n.slug)}
    />
  );
}
