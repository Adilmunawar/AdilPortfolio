import type { Metadata } from 'next';
import Image from 'next/image';
import { asset } from '@/lib/asset';
import { notFound } from 'next/navigation';
import { ProjectCover } from '@/components/covers/ProjectCover';
import ReaderFX from '@/components/site/articles/ReaderFX';
import SplitWords from '@/components/site/articles/SplitWords';
import { SITE_URL, profile } from '@/content/profile';
import { projects, projectBySlug, KIND_LABEL, firstSentence, type Project } from '@/content/projects';

/**
 * One page per published project in projects.json: what it does, the stack, and where to see it.
 * Static at build time. Product pages show the real screenshot; models and repositories show their SVG cover.
 * Motion (reader-motion.css): the head and artwork play a CSS entrance; ReaderFX reveals the body blocks on scroll.
 */

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

const clip = (s: string, n = 158) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n))}…`);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = projectBySlug(params.slug);
  if (!p) return {};
  const description = clip(firstSentence(p.description));
  const url = `${SITE_URL}/projects/${p.slug}`;
  return {
    title: p.title,
    description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      type: 'article',
      url,
      title: `${p.title} | ${profile.name}`,
      description,
      siteName: `${profile.name} Portfolio`,
      images: [{ url: p.image ?? '/og-image.png', alt: p.title }],
    },
    twitter: { card: 'summary_large_image', title: p.title, description },
  };
}

function jsonLd(p: Project) {
  const url = `${SITE_URL}/projects/${p.slug}`;
  const shared = {
    '@id': `${url}#project`,
    name: p.title,
    description: p.description,
    url,
    inLanguage: 'en',
    keywords: p.tech.join(', '),
    author: { '@id': `${SITE_URL}/#person` },
    creator: { '@id': `${SITE_URL}/#person` },
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(p.image ? { image: `${SITE_URL}${p.image}` } : {}),
    ...(p.year ? { dateCreated: String(p.year) } : {}),
    ...(p.github || p.live ? { sameAs: [p.live, p.github].filter(Boolean) } : {}),
  };
  const main = p.kind === 'model'
    ? { '@type': 'CreativeWork', ...shared, genre: p.category, about: p.spec?.task }
    : { '@type': 'SoftwareApplication', ...shared, applicationCategory: p.kind === 'product' ? 'WebApplication' : 'DeveloperApplication', operatingSystem: 'Web', ...(p.github ? { codeRepository: p.github } : {}), ...(p.live ? { installUrl: p.live } : {}) };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      main,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: profile.name, item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${SITE_URL}/#projects` },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
}

const ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

export default function ProjectPage({ params }: { params: { slug: string } }) {
  const p = projectBySlug(params.slug);
  if (!p) notFound();

  const i = projects.indexOf(p);
  const next = projects[(i + 1) % projects.length];
  const related = projects.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 3);
  const facts: [string, string | null | undefined][] = [
    ['Type', `${KIND_LABEL[p.kind]}${p.kind === 'model' ? ', private' : ''}`],
    ['Task', p.spec?.task],
    ['Framework', p.spec?.framework],
    ['Domain', p.domain],
    ['For', p.client],
    ['Year', p.year ? String(p.year) : null],
  ];

  return (
    <div className="pj" key={p.slug /* fresh DOM per project, so reveal state never carries over */}>
      <ReaderFX scope="project" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(p)) }} />
      <header className="top solid">
        <div className="in">
          <a className="brand" href="/"><i />Adil Munawar</a>
          <nav aria-label="Primary">
            <ul>
              <li><a href="/#work">Work</a></li><li><a href="/#projects">Projects</a></li><li><a href="/#zenith">Ask my AI</a></li><li><a href="/#proof">Proof</a></li>
            </ul>
          </nav>
          <a className="btn btn-ghost" href="/#contact">Start a conversation</a>
        </div>
      </header>

      <main className="wrap pj-main">
        <nav className="pj-crumb mono" aria-label="Breadcrumb"><a href="/#projects">Projects</a><span aria-hidden="true">/</span><span aria-current="page">{p.title}</span></nav>
        <div className="pj-head">
          <div>
            <p className="pj-kind mono"><span>{KIND_LABEL[p.kind]}</span>{p.category}</p>
            <h1><SplitWords text={p.title} /></h1>
          </div>
          <div className="pj-act">
            {p.live ? <a className="btn btn-primary" href={p.live} target="_blank" rel="noopener">Open live site {ARROW}</a> : null}
            {p.github ? <a className="btn btn-ghost" href={p.github} target="_blank" rel="noopener">View the code</a> : null}
            {!p.live && !p.github ? <a className="btn btn-primary" href="/#contact">Ask about this work {ARROW}</a> : null}
          </div>
        </div>

        <figure className={p.image ? 'pj-art shot' : 'pj-art'}>
          {p.image
            ? <Image src={asset(p.image)} alt={`${p.title}, screenshot`} fill sizes="(max-width: 1320px) 100vw, 1208px" priority />
            : <ProjectCover id={p.id} title={p.title} />}
        </figure>

        <div className="pj-body">
          <div className="pj-desc">
            <h2 className="mono">What it does</h2>
            <p>{p.description}</p>
            {p.kind === 'model'
              ? <p className="pj-note">Built for a client or as internal research, so the code and data stay private. Happy to walk through what it does and how it reaches production.</p>
              : null}
          </div>
          <aside className="pj-facts" aria-label="Project facts">
            <dl>{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="mono">{k}</dt><dd>{v}</dd></div>)}</dl>
            <h2 className="mono">Stack</h2>
            <ul className="pj-tech">{p.tech.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
          </aside>
        </div>

        {related.length ? (
          <section className="pj-more" aria-labelledby="pj-more-h">
            <h2 id="pj-more-h" className="mono">More in {p.category}</h2>
            <ul>
              {related.map((r) => (
                <li key={r.slug}><a href={`/projects/${r.slug}`}><b>{r.title}</b><span>{firstSentence(r.description)}</span>{ARROW}</a></li>
              ))}
            </ul>
          </section>
        ) : null}

        <a className="pj-next" href={`/projects/${next.slug}`}><span className="mono">Next project</span><b>{next.title}</b>{ARROW}</a>
      </main>

      <footer className="wrap pj-foot mono">
        <span>© 2026 {profile.name} · {profile.headline} · {profile.location.label}</span>
        <span><a href="/#projects">All projects</a> · <a href="/llms.txt">llms.txt</a></span>
      </footer>
    </div>
  );
}
