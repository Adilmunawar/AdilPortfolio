'use client';
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';

/**
 * Lazy mount for the certificate masonry (Achievements + CertificateDocument): nothing of it is in the home
 * page's First Load JS. Until it loads, the server-rendered fallback (a plain list of every certificate)
 * stays in place, so the record is readable without JavaScript and by crawlers.
 */
export default function CertWall({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [Wall, setWall] = useState<ComponentType | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let done = false;
    const load = () => {
      if (done) return;
      done = true;
      import('@/components/Achievements').then((m) => setWall(() => m.default)).catch(() => { done = false; });
    };
    if (!('IntersectionObserver' in window)) { load(); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '800px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref} className="certwall">{Wall ? <Wall /> : children}</div>;
}
