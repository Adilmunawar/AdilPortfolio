'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { CertificateDocument } from './CertificateDocument';
import { certificates, type Certificate } from '@/content/certificates';

/**
 * The certificate masonry, exactly as the original portfolio showed it (real scans at their own proportions,
 * issuer-themed documents where no scan exists, caption on hover), on white. The record dialog is portalled to <body>. A click opens the full record:
 * issuer, date, credential ID with copy, description and, where the issuer publishes one, a verify link.
 * Styles: .gal/.ct/.fr/.ctc and .lbx in site.css, motion in motion-home-b.css. Mounted lazily by site/proof/CertWall.tsx.
 * Entrance: tiles rise in as they scroll into view, staggered within each batch that arrives together (so the
 * columns fill in a wave instead of sweeping down one column). If anything goes wrong every tile is shown.
 */

const GRID_SIZES = '(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 300px';
const ARROW = <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" /></svg>;

const ratio = (c: Certificate) => (c.src && c.width && c.height ? `${c.width} / ${c.height}` : '4 / 3');

function Media({ c, sizes, eager = false }: { c: Certificate; sizes: string; eager?: boolean }) {
  return (
    <div className="fr" style={{ aspectRatio: ratio(c) }}>
      {c.src
        ? <Image src={c.src} alt={`${c.alt}, ${c.issuer}`} fill sizes={sizes} loading={eager ? 'eager' : 'lazy'} />
        : <CertificateDocument title={c.alt} issuer={c.issuer} issued={c.issued} credentialId={c.credentialId} />}
    </div>
  );
}

export default function Achievements() {
  const [open, setOpen] = useState<number | null>(null);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  const opener = useRef<HTMLButtonElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const gal = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = gal.current;
    if (!root) return;
    const tiles = Array.from(root.querySelectorAll<HTMLElement>('.ct'));
    const showAll = () => tiles.forEach((t) => t.classList.add('in'));
    if (!('IntersectionObserver' in window)) { showAll(); return; }
    const timers: number[] = [];
    const io = new IntersectionObserver((es) => {
      let k = 0;
      for (const e of es) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const el = e.target as HTMLElement;
        timers.push(window.setTimeout(() => el.classList.add('in'), Math.min(k++, 9) * 70));
      }
    }, { rootMargin: '0px 0px -6% 0px' });
    tiles.forEach((t) => io.observe(t));
    // Safety net: tiles already scrolled past (or a stalled observer) never stay hidden.
    const late = window.setTimeout(() => tiles.forEach((t) => { if (t.getBoundingClientRect().top < innerHeight) t.classList.add('in'); }), 3000);
    return () => { io.disconnect(); timers.forEach((t) => window.clearTimeout(t)); window.clearTimeout(late); };
  }, []);

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (open === null) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !dialog.current) return;
      const f = Array.from(dialog.current.querySelectorAll<HTMLElement>('button, a[href]')).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { root.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [open, close]);

  const copy = async (id: string) => {
    try { await navigator.clipboard.writeText(id); setCopied('ok'); } catch { setCopied('fail'); }
    window.setTimeout(() => setCopied('idle'), 1500);
  };

  // Keep the last record on screen while the dialog fades out.
  const last = useRef(0);
  if (open !== null) last.current = open;
  const c = certificates[open ?? last.current];
  const shown = open !== null;

  return (
    <>
      <div className="gal gx" ref={gal}>
        {certificates.map((item, i) => (
          <button
            key={item.alt}
            className="ct"
            type="button"
            aria-label={`Open certificate: ${item.alt}`}
            onClick={(e) => { opener.current = e.currentTarget; setCopied('idle'); setOpen(i); }}
          >
            <Media c={item} sizes={GRID_SIZES} />
            <span className="ctc"><b>{item.alt}</b><span>{item.issuer}{item.issued ? ` · ${item.issued}` : ''}</span></span>
          </button>
        ))}
      </div>

      {createPortal(<div
        className={shown ? 'lbx open' : 'lbx'}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lbx-t"
        aria-hidden={!shown}
        ref={dialog}
        onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      >
        {c ? (
          <div className="lbx-card">
            <button className="lbx-x" type="button" aria-label="Close certificate" onClick={close} ref={closeBtn}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
            <div className="lbx-vis"><Media c={c} sizes="(max-width: 900px) 100vw, 680px" eager /></div>
            <div className="lbx-info">
              <p className="mono">{c.issuer}</p>
              <h3 id="lbx-t">{c.alt}</h3>
              <p className="lbx-ds">{c.description}</p>
              <dl>
                <dt>Holder</dt><dd>Adil Munawar</dd>
                {c.issued ? <><dt>Issued</dt><dd>{c.issued}</dd></> : null}
                <dt>Credential ID</dt><dd className="mono">{c.credentialId ?? 'Not published by the issuer'}</dd>
              </dl>
              <div className="lbx-act">
                {c.credentialId ? (
                  <button className="btn btn-ghost" type="button" onClick={() => copy(c.credentialId!)}>
                    {copied === 'ok' ? 'ID copied' : copied === 'fail' ? 'Copy failed' : 'Copy ID'}
                  </button>
                ) : null}
                {c.verifyUrl ? <a className="btn btn-primary" href={c.verifyUrl} target="_blank" rel="noopener">Verify with issuer {ARROW}</a> : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>, document.body)}
    </>
  );
}
