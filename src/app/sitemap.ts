import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/content/profile';
import { linkedEntries } from '@/content/llms-entries';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const { cases, notes, projects } = linkedEntries();
  const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'monthly') =>
    ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency, priority });
  return [
    page('', 1, 'weekly'),
    page('/software', 0.9),
    page('/work/novascope', 0.9),
    ...cases.map((e) => page(e.href, 0.8)),
    ...projects.map((e) => page(e.href, 0.7)),
    ...notes.map((e) => page(e.href, 0.7)),
    // Machine-readable profiles, rendered at build time from src/content (see src/content/llms.ts).
    page('/llms.txt', 0.6, 'weekly'),
    page('/llms-full.txt', 0.5, 'weekly'),
    page('/ai-profile.json', 0.5, 'weekly'),
  ];
}
