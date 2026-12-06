/**
 * Shared server layout for /case-studies/<slug> and /notes/<slug>: back link to the home section, title block,
 * live cover, optional challenge and solution, the full body, and a link to the next item.
 */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { SITE_URL, profile } from '@/content/profile';
import Markdown from './Markdown';
import ReadProgress from './ReadProgress';
import { metaDescription, readingMinutes } from './data';

const Back = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M19 12H5M11 5l-7 7 7 7" />
  </svg>
);
const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 5l7 7-7 7" />
  </svg>
);

/** The body opens with an H2 repeating the title; the page already has the H1, so drop it. */
const withoutLeadTitle = (md: string) => md.replace(/^\s*##\s+[^\n]*\n+/, '');

export interface ShellProps {
  kind: 'case' | 'note';
  path: string;
  title: string;
  excerpt: string;
  tags: string[];
  content: string;
  cover: ReactNode;
  challenge?: string;
  solution?: string;
  next?: { href: string; title: string };
}

export function articleJsonLd({ path, title, excerpt, tags }: Pick<ShellProps, 'path' | 'title' | 'excerpt' | 'tags'>) {
  const url = `${SITE_URL}${path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: title,
    description: metaDescription(excerpt),
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: `${SITE_URL}/og-image.png`,
    inLanguage: 'en',
    keywords: tags.join(', '),
    author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: profile.name, url: SITE_URL },
    publisher: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: profile.name },
    isPartOf: { '@type': 'WebSite', '@id': `${SITE_URL}/#website` },
  };
}

export default function ArticleShell(p: ShellProps) {
  const isCase = p.kind === 'case';
  const back = isCase ? { href: '/#cases', label: 'All case studies' } : { href: '/#notes', label: 'All notes' };
  const minutes = readingMinutes(p.content);
  const ld = JSON.stringify(articleJsonLd(p)).replace(/</g, '\\u003c');

  return (
    <div className="rd-page">
      <ReadProgress />
      <header className="rd-top">
        <div className="rd-wrap rd-topin">
          <Link href={back.href} className="rd-back"><Back />{back.label}</Link>
          <Link href="/" className="rd-home mono">{profile.name}</Link>
        </div>
      </header>

      <main>
        <article className="rd-article">
          <div className="rd-wrap">
            <p className="rd-kicker mono">
              <span>{isCase ? 'Case study' : 'Note'}</span><span aria-hidden="true">·</span><span>{minutes} min read</span>
            </p>
            <h1 className="rd-title">{p.title}</h1>
            <p className="rd-dek">{p.excerpt}</p>
            {p.tags.length > 0 && (
              <ul className="rd-tags" aria-label={isCase ? 'Stack' : 'Topics'}>
                {p.tags.map((t) => <li className="chip" key={t}>{t}</li>)}
              </ul>
            )}
          </div>

          <div className="rd-wrap rd-wide">
            <div className="rd-cover">{p.cover}</div>
          </div>

          <div className="rd-wrap">
            {(p.challenge || p.solution) && (
              <div className="rd-brief">
                {p.challenge && <div><p className="mono">Challenge</p><p>{p.challenge}</p></div>}
                {p.solution && <div><p className="mono">Solution</p><p>{p.solution}</p></div>}
              </div>
            )}

            <Markdown source={withoutLeadTitle(p.content)} />

            <footer className="rd-end">
              <Link href={back.href} className="arrow-link rd-endback"><Back />{back.label}</Link>
              {p.next && (
                <Link href={p.next.href} className="rd-next">
                  <span className="mono">Next {isCase ? 'case study' : 'note'}</span>
                  <b>{p.next.title}</b>
                  <span className="arrow-link">Read <Arrow /></span>
                </Link>
              )}
            </footer>
          </div>
        </article>
      </main>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
    </div>
  );
}
