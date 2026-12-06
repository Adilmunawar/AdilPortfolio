'use client';
import { useId } from 'react';
import { ARTICLE_COVERS } from './articles';
import { NOTE_INLINE_COVERS, NoteFallback, type NoteCoverId } from './note-inline';

export type { NoteCoverId };

export function NoteCover({ cover, title, className }: { cover?: string; title: string; className?: string }) {
  const uid = `nt-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const Article = cover ? ARTICLE_COVERS[cover] : undefined;
  if (Article) return <Article uid={uid} title={title} className={className} />;
  const Cover = (cover && NOTE_INLINE_COVERS[cover as NoteCoverId]) || NoteFallback;
  return <Cover title={title} className={className} />;
}

export default NoteCover;
