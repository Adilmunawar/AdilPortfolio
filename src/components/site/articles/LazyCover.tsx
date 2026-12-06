'use client';
/**
 * Mounts one animated cover inside a server-rendered `.cv.cvx` box. Nothing loads until the box is within ~400px of
 * the viewport; then only that cover's module is imported (one chunk per article cover, one shared chunk for the
 * inline case covers and one for the inline note covers). The cover's own CoverFrame toggles `cover-live`, so it
 * animates only while on screen. The parent box gets `loaded`, which stops its placeholder shimmer.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { CoverComponent } from '@/components/covers/shared';

type Mod = { COVER: CoverComponent };
const article = (load: () => Promise<Mod>) => () => load().then((m) => m.COVER);
const caseInline = (id: 'recruitment-engine' | 'agent-orchestration' | 'realtime-data') => () =>
  import('@/components/covers/case-inline').then((m) => m.CASE_INLINE_COVERS[id] as CoverComponent);
const noteInline = (id: 'recon' | 'public-wifi' | 'game-economy') => () =>
  import('@/components/covers/note-inline').then((m) => m.NOTE_INLINE_COVERS[id] as unknown as CoverComponent);

const LOADERS: Record<string, () => Promise<CoverComponent>> = {
  'adinox-authenticator': article(() => import('@/components/covers/articles/adinox-authenticator')),
  'boundary-aware-losses': article(() => import('@/components/covers/articles/boundary-aware-losses')),
  'crop-type-classification': article(() => import('@/components/covers/articles/crop-type-classification')),
  'enterprise-rag-pipeline': article(() => import('@/components/covers/articles/enterprise-rag-pipeline')),
  'evaluating-rag-before-tuning': article(() => import('@/components/covers/articles/evaluating-rag-before-tuning')),
  'farm-digitisation-pipeline': article(() => import('@/components/covers/articles/farm-digitisation-pipeline')),
  'field-boundary-model': article(() => import('@/components/covers/articles/field-boundary-model')),
  'gpu-memory-training-budget': article(() => import('@/components/covers/articles/gpu-memory-training-budget')),
  'hnsw-vector-index-internals': article(() => import('@/components/covers/articles/hnsw-vector-index-internals')),
  'llm-inference-internals': article(() => import('@/components/covers/articles/llm-inference-internals')),
  'mcp-tool-server-design': article(() => import('@/components/covers/articles/mcp-tool-server-design')),
  'model-serving-scheduled-inference': article(() => import('@/components/covers/articles/model-serving-scheduled-inference')),
  'postgres-rls-multi-tenant': article(() => import('@/components/covers/articles/postgres-rls-multi-tenant')),
  'streaming-llm-responses': article(() => import('@/components/covers/articles/streaming-llm-responses')),
  'tiled-inference-large-rasters': article(() => import('@/components/covers/articles/tiled-inference-large-rasters')),
  'totp-internals-authenticator': article(() => import('@/components/covers/articles/totp-internals-authenticator')),
  'recruitment-engine': caseInline('recruitment-engine'),
  'agent-orchestration': caseInline('agent-orchestration'),
  'realtime-data': caseInline('realtime-data'),
  recon: noteInline('recon'),
  'public-wifi': noteInline('public-wifi'),
  'game-economy': noteInline('game-economy'),
};

export default function LazyCover({ cover, title }: { cover: string; title: string }) {
  const slot = useRef<HTMLSpanElement>(null);
  const [Comp, setComp] = useState<CoverComponent | null>(null);
  const uid = `lc-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useEffect(() => {
    const el = slot.current;
    const load = LOADERS[cover];
    if (!el || !load) return;
    let cancelled = false;
    const start = () => {
      load()
        .then((C) => {
          if (cancelled || !C) return;
          setComp(() => C);
          el.parentElement?.classList.add('loaded');
        })
        .catch(() => {});
    };
    if (!('IntersectionObserver' in window)) {
      start();
      return () => { cancelled = true; };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        start();
      },
      { rootMargin: '400px 0px 400px 0px' }
    );
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); };
  }, [cover]);

  return <span ref={slot} className="cvslot">{Comp ? <Comp uid={uid} title={title} /> : null}</span>;
}
