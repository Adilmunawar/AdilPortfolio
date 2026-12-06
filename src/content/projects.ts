import data from '@/lib/projects.json';

/**
 * The projects index (#projects) and /projects/[slug] read from src/lib/projects.json through here.
 * `id` stays stable because the SVG covers are keyed on it; `slug` is the public URL. Only entries with
 * `published: true` appear anywhere on the site, in Zenith or in the generated indexes.
 */
export type ProjectKind = 'model' | 'product' | 'repo';

export type Project = {
  id: string;
  slug: string;
  published: boolean;
  title: string;
  category: string;
  kind: ProjectKind;
  client: string | null;
  domain: string | null;
  year: number | null;
  description: string;
  tech: string[];
  github: string | null;
  live: string | null;
  highlight: boolean;
  image?: string;
  spec?: { task?: string; framework?: string };
};

export const projects = (data as unknown as Project[]).filter((p) => p.published);

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

export const KIND_LABEL: Record<ProjectKind, string> = { model: 'Model', product: 'Product', repo: 'Open source' };

export const FILTERS: [ProjectKind | 'all', string][] = [['all', 'All'], ['model', 'Models'], ['product', 'Products'], ['repo', 'Open source']];

/** First sentence of a description, for the index row. */
export const firstSentence = (s: string) => {
  const m = s.match(/^(.*?[.!?])\s+[A-Z]/);
  return m ? m[1] : s;
};
