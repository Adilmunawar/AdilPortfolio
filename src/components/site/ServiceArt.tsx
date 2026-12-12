import { asset } from '@/lib/asset';
import type { ReactNode } from 'react';
import type { Glyph } from '@/content/capabilities';

/**
 * One small animated illustration per service (240x150), showing what the service does rather than decorating it.
 * Pure SVG + CSS keyframes (`.sa-*` in site.css), transform and opacity only; loops pause with the section.
 */
const P = '#1F5EFF', D = '#0B2A7A', L = '#D3DBE8', S = '#F3F6FB';

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg className="sa" viewBox="0 0 240 150" aria-hidden="true">
      <rect x="0.5" y="0.5" width="239" height="149" rx="14" fill="#fff" stroke="#E2E7EF" />
      {children}
    </svg>
  );
}

/** Earth observation: a scan line wipes the real satellite tile into its classified crop map (transform-only wipe). */
const LEGEND: [string, string][] = [['Sugarcane', '#1F5EFF'], ['Wheat', '#7BC67E'], ['Maize', '#F5A524']];
function EO() {
  return (
    <div className="sa sa-eo" aria-hidden="true">
      <div className="sa-eo-map">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset('/p/real/svc-imagery.webp')} alt="" width={480} height={300} loading="lazy" decoding="async" />
        <div className="sa-eo-top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset('/p/real/svc-crops.webp')} alt="" width={480} height={300} loading="lazy" decoding="async" />
        </div>
        <span className="sa-eo-tag sa-eo-a">Imagery</span>
        <span className="sa-eo-tag sa-eo-b">Crop map</span>
      </div>
      <div className="sa-eo-leg">{LEGEND.map(([n, c]) => <span key={n}><i style={{ background: c }} />{n}</span>)}</div>
    </div>
  );
}

/** RAG and agents: documents become vectors, and an answer arrives with its citations. */
function RAG() {
  return (
    <Frame>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${16 + i * 6} ${24 + i * 8})`}>
          <rect width="46" height="56" rx="6" fill="#fff" stroke={L} />
          <path d="M9 14h28M9 22h22M9 30h26M9 38h16" stroke="#C9D3E3" strokeWidth="3" strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(96 36)">
        {[[6, 8], [22, 4], [14, 22], [30, 18], [8, 36], [26, 34], [40, 30], [38, 8]].map(([x, y], i) => (
          <circle key={i} className="sa-vec" style={{ animationDelay: `${i * 0.18}s` }} cx={x} cy={y} r="4" fill={i % 3 ? P : D} />
        ))}
      </g>
      <rect className="sa-pkt" x="70" y="62" width="10" height="4" rx="2" fill={P} />
      <rect className="sa-pkt d2" x="142" y="62" width="10" height="4" rx="2" fill={P} />
      <g transform="translate(152 30)">
        <rect width="76" height="78" rx="10" fill={D} />
        <rect className="sa-line" x="10" y="14" width="56" height="5" rx="2.5" fill="#9DBBFF" />
        <rect className="sa-line d2" x="10" y="26" width="46" height="5" rx="2.5" fill="#9DBBFF" />
        <rect className="sa-line d3" x="10" y="38" width="52" height="5" rx="2.5" fill="#9DBBFF" />
        <g className="sa-pop d4"><rect x="10" y="54" width="18" height="14" rx="4" fill={P} /><text x="19" y="64" textAnchor="middle" fontSize="8" fill="#fff" fontFamily="var(--font-sans), Inter, sans-serif" fontWeight="500">1</text></g>
        <g className="sa-pop d5"><rect x="32" y="54" width="18" height="14" rx="4" fill={P} /><text x="41" y="64" textAnchor="middle" fontSize="8" fill="#fff" fontFamily="var(--font-sans), Inter, sans-serif" fontWeight="500">2</text></g>
      </g>
      <text x="190" y="128" textAnchor="middle" fontSize="9" fill="#8A93A3" fontFamily="var(--font-sans), Inter, sans-serif" fontWeight="500">cited answer</text>
    </Frame>
  );
}

/** Platforms and products: a dashboard whose bars grow, synced to a field app. */
function PROD() {
  const bars = [34, 52, 28, 60, 44, 70];
  return (
    <Frame>
      <rect x="14" y="16" width="160" height="118" rx="9" fill={S} stroke={L} />
      <rect x="14" y="16" width="34" height="118" rx="9" fill="#E8EEF8" />
      {[30, 44, 58, 72].map((y) => <rect key={y} x="22" y={y} width="18" height="5" rx="2.5" fill={y === 30 ? P : '#C9D3E3'} />)}
      <rect x="58" y="26" width="48" height="20" rx="5" fill="#fff" stroke={L} /><rect x="112" y="26" width="52" height="20" rx="5" fill="#fff" stroke={L} />
      <rect x="64" y="33" width="24" height="5" rx="2.5" fill={D} /><rect x="118" y="33" width="30" height="5" rx="2.5" fill={P} />
      {bars.map((h, i) => (
        <rect key={i} className="sa-bar" style={{ animationDelay: `${i * 0.15}s` }} x={62 + i * 17} y={124 - h} width="11" height={h} rx="3" fill={i === 5 ? P : '#9DBBFF'} />
      ))}
      <g className="sa-float">
        <rect x="170" y="38" width="56" height="98" rx="11" fill={D} />
        <rect x="176" y="48" width="44" height="78" rx="6" fill="#fff" />
        {[56, 70, 84, 98].map((y, i) => <rect key={y} className="sa-line" style={{ animationDelay: `${0.4 + i * 0.2}s` }} x="181" y={y} width={i % 2 ? 26 : 34} height="7" rx="3.5" fill={i === 0 ? P : '#C9D3E3'} />)}
      </g>
    </Frame>
  );
}

/** Data and cloud: records leave the database, pass each stage and land as a live chart. */
function DATA() {
  const F = 'var(--font-sans), Inter, sans-serif';
  return (
    <Frame>
      {/* source database */}
      <g transform="translate(16 46)">
        <ellipse cx="15" cy="6" rx="15" ry="6" fill={D} />
        <path d="M0 6v38c0 3.3 6.7 6 15 6s15-2.7 15-6V6" fill={D} />
        <path d="M0 19c0 3.3 6.7 6 15 6s15-2.7 15-6M0 32c0 3.3 6.7 6 15 6s15-2.7 15-6" stroke="#3B5CB8" fill="none" />
      </g>
      <text x="31" y="114" textAnchor="middle" fontSize="8.5" fill="#8A93A3" fontFamily={F} fontWeight="500">Source</text>
      {/* connector first, then the records, then the stage cards on top: records pass behind the cards, never over a label */}
      <path d="M48 72H190" stroke={L} strokeWidth="1.5" />
      {[0, 1, 2].map((i) => <rect key={i} className="sa-run" style={{ animationDelay: `${i * 0.9}s` }} x="46" y="69.5" width="8" height="5" rx="2.5" fill={P} />)}
      {['Ingest', 'Clean', 'Serve'].map((t, i) => (
        <g key={t} transform={`translate(${58 + i * 44} 57)`}>
          <rect width="36" height="30" rx="7" fill="#fff" stroke={L} />
          <rect className="sa-stage" style={{ animationDelay: `${0.45 + i * 0.6}s` }} width="36" height="30" rx="7" fill="#EEF3FF" stroke={P} />
          <circle cx="18" cy="10" r="2.2" fill={i === 2 ? P : '#9DBBFF'} />
          <text x="18" y="23" textAnchor="middle" fontSize="7.6" fill="#0B1426" fontFamily={F} fontWeight="600">{t}</text>
        </g>
      ))}
      {/* the live view the pipeline feeds */}
      <g transform="translate(190 50)">
        <rect width="38" height="44" rx="7" fill={S} stroke={L} />
        <path d="M6 34l6-7 5 3 6-9 5 4 4-5" fill="none" stroke={P} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="6" y="8" width="16" height="3.5" rx="1.75" fill="#C9D3E3" />
        <rect className="sa-wipe" x="4" y="15" width="30" height="24" fill={S} />
      </g>
      <text x="209" y="114" textAnchor="middle" fontSize="8.5" fill="#8A93A3" fontFamily={F} fontWeight="500">Live view</text>
    </Frame>
  );
}

export default function ServiceArt({ kind }: { kind: Glyph }) {
  if (kind === 'eo') return <EO />;
  if (kind === 'rag') return <RAG />;
  if (kind === 'prod') return <PROD />;
  return <DATA />;
}
