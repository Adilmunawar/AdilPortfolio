'use client';
/**
 * Mermaid diagram for the white reader. The mermaid library is imported only when a diagram nears the viewport,
 * and the source text stays visible (as a plain block) until the SVG is ready or if rendering fails.
 */
import { useEffect, useId, useRef, useState } from 'react';

let ready: Promise<typeof import('mermaid').default> | null = null;
let seq = 0;

function loadMermaid() {
  if (!ready) {
    ready = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'base',
        securityLevel: 'strict',
        fontFamily: 'inherit',
        themeVariables: {
          background: '#FFFFFF',
          primaryColor: '#F6F8FB',
          primaryTextColor: '#0B1426',
          primaryBorderColor: '#1F5EFF',
          lineColor: '#8A93A3',
          secondaryColor: '#EEF2F8',
          tertiaryColor: '#FFFFFF',
          fontSize: '13px',
        },
      });
      return mermaid;
    });
  }
  return ready;
}

export default function Mermaid({ chart }: { chart: string }) {
  const box = useRef<HTMLDivElement>(null);
  const rid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [svg, setSvg] = useState('');

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let cancelled = false;
    const render = () => {
      const id = `mmd-${rid}-${seq++}`;
      loadMermaid()
        .then((m) => m.render(id, chart.trim()))
        .then(({ svg: out }) => { if (!cancelled) setSvg(out); })
        .catch((err) => {
          document.getElementById(`d${id}`)?.remove();
          if (process.env.NODE_ENV !== 'production') console.warn('mermaid render failed', err);
        });
    };
    if (!('IntersectionObserver' in window)) { render(); return () => { cancelled = true; }; }
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      render();
    }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => { cancelled = true; io.disconnect(); };
  }, [chart, rid]);

  return svg ? (
    <div ref={box} className="rd-mermaid" dangerouslySetInnerHTML={{ __html: svg }} />
  ) : (
    <div ref={box} className="rd-mermaid">
      <pre className="rd-mermaid-src">{chart.trim()}</pre>
    </div>
  );
}
