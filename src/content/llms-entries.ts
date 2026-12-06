/**
 * Case studies, notes and projects linked from the llms files. Filled from the same data the
 * /case-studies, /notes and /projects routes render.
 */
import { projects, firstSentence } from './projects';
import { articleEntries } from '@/components/site/articles/data';

export type LinkedEntry = { title: string; href: string; summary: string };

export function linkedEntries(): { cases: LinkedEntry[]; notes: LinkedEntry[]; projects: LinkedEntry[] } {
  const { cases, notes } = articleEntries();
  return {
    cases,
    notes,
    projects: projects.map((p) => ({ title: p.title, href: `/projects/${p.slug}`, summary: firstSentence(p.description) })),
  };
}
