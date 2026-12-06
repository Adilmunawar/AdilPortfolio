'use client';
import { useId } from 'react';
import { ARTICLE_COVERS } from './articles';
import { CASE_INLINE_COVERS, CaseFallback, type CoverId } from './case-inline';

export type { CoverId };

export function CaseStudyCover({ cover, title, className }: { cover: string; title: string; className?: string }) {
  const uid = `cs-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const Article = ARTICLE_COVERS[cover];
  if (Article) return <Article uid={uid} title={title} className={className} />;
  const Cover = CASE_INLINE_COVERS[cover as CoverId] ?? CaseFallback;
  return <Cover title={title} className={className} />;
}

export default CaseStudyCover;
