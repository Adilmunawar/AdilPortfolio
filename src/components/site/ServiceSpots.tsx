import type { CSSProperties, ReactNode } from 'react';
import type { services } from '@/content/profile';

/**
 * One small flat illustration in the site's blues per service line (96x84). Each one plays a short story on a single
 * clock (anticipation, action, settle, reset), so its parts are sequenced, not independent loops.
 * Pure SVG + CSS keyframes (`.sv-*` in css/services.css), transform and opacity only plus a few short stroke draws.
 *
 * Structure: `.sv-l0` (shadow plane), `.sv-l1` (back), `.sv-l2` (front), `.sv-l3` (closest) are the depth layers that
 * assemble on reveal and part on hover. `.sv-hd` (a stroke that draws) and `.sv-hp` (a group that pops) only show on
 * hover: the "activated" state. Never put a class on an element that carries a `transform` attribute (CSS transforms
 * and `transform-box:fill-box` would override it): nest a classed group inside instead.
 */
type Id = (typeof services)[number]['id'];
// Site palette only: primary blue, deep navy, and the light blues used on dark bands (#7FA4FF / #9DBBFF).
const B = '#1F5EFF', D = '#0B2A7A', S = '#C9D7FF', T = '#EAF0FF', A = '#7FA4FF', G = '#DCE4F3';
/** Phase offset inside one illustration's story (added to the card's start delay). */
const o = (s: number) => ({ '--o': `${s}s` }) as CSSProperties;

function Art({ id, children }: { id: Id; children: ReactNode }) {
  return (
    <svg className={`sv-art sv-${id}`} viewBox="0 0 96 84" aria-hidden="true">
      <g className="sv-l sv-l0">
        <ellipse cx="48" cy="79.5" rx="34" ry="3.5" fill={G} />
        <ellipse cx="48" cy="79.6" rx="19" ry="1.9" fill={D} fillOpacity=".08" />
      </g>
      {children}
    </svg>
  );
}

/** Machine learning and remote sensing: the satellite passes, its footprint sweeps the fields and each fills with its class. */
const CELLS: [number, number, string][] = [[0, 0, B], [24, 0, A], [48, 0, S], [0, 13, S], [24, 13, B], [48, 13, A]];
function ML() {
  return (
    <Art id="ml">
      <g className="sv-l sv-l1">
        <g transform="translate(13 50)">
          {CELLS.map(([x, y, c], i) => (
            <g key={i}>
              <rect x={x} y={y} width="21" height="11" rx="2" fill={T} stroke={S} />
              <rect className="sv-ml-cell" style={o(x / 24 * 0.52)} x={x} y={y} width="21" height="11" rx="2" fill={c} />
            </g>
          ))}
          <rect className="sv-ml-sweep" x="0" y="-2" width="1.6" height="28" rx=".8" fill={D} />
        </g>
        <g className="sv-hp" style={{ '--hs': 1.15 } as CSSProperties}>
          <path d="M10 52v-5h5M80 47h5v5M85 72v5h-5M15 77h-5v-5" stroke={B} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </g>
      <g className="sv-l sv-l2">
        <g className="sv-ml-sat">
          <path className="sv-ml-beam" d="M43 30L18 48h60L53 30z" fill={B} />
          <rect x="22" y="12" width="15" height="9" rx="1.5" fill={B} />
          <rect x="59" y="12" width="15" height="9" rx="1.5" fill={B} />
          <path d="M27 12v9M32 12v9M64 12v9M69 12v9" stroke="#fff" strokeOpacity=".5" />
          <path d="M37 16.5h4M55 16.5h4" stroke={D} strokeWidth="2" />
          <rect x="41" y="8" width="14" height="17" rx="3" fill={D} />
          <rect x="43" y="10" width="4" height="13" rx="1.5" fill="#fff" fillOpacity=".14" />
          <circle className="sv-ml-eye" cx="48" cy="28" r="3" fill={A} />
        </g>
      </g>
    </Art>
  );
}

/** RAG and agentic systems: a lens reads down the document, locks on the passage, and the answer arrives with a citation. */
function RAG() {
  return (
    <Art id="rag">
      <g className="sv-l sv-l1">
        <rect x="12" y="10" width="38" height="50" rx="5" fill={T} stroke={S} />
        <rect x="18" y="16" width="38" height="52" rx="5" fill="#fff" stroke={S} />
        <rect className="sv-rag-hl" x="22" y="23" width="30" height="6.5" rx="2" fill={A} fillOpacity=".5" />
        <rect className="sv-rag-hit" x="22" y="39" width="30" height="6.5" rx="2" fill={B} fillOpacity=".28" />
        {[[26, 26], [34, 20], [42, 24], [50, 18], [58, 22]].map(([y, w]) => (
          <rect key={y} x="24" y={y} width={w} height="3.5" rx="1.75" fill={S} />
        ))}
        <path className="sv-hd" pathLength={1} d="M52.5 42.5c12 0 23 1.5 31 7" stroke={D} strokeWidth="1.3" strokeLinecap="round" />
      </g>
      <g className="sv-l sv-l2">
        <g className="sv-rag-lens">
          <circle cx="46" cy="40" r="9" fill="#fff" fillOpacity=".55" stroke={D} strokeWidth="3.5" />
          <path d="M42 35.5a5.5 5.5 0 0 1 4-1.8" stroke={A} strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M52.5 46.5l6 6" stroke={D} strokeWidth="4.5" strokeLinecap="round" />
        </g>
        <g className="sv-rag-bub">
          <path d="M60 52h24a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H70l-6 5v-5h-4a6 6 0 0 1-6-6v-8a6 6 0 0 1 6-6z" fill={B} />
          <rect className="sv-rag-ty" x="60" y="58" width="22" height="3" rx="1.5" fill="#fff" />
          <rect className="sv-rag-ty" style={o(0.24)} x="60" y="64" width="14" height="3" rx="1.5" fill="#fff" fillOpacity=".7" />
          <circle className="sv-rag-cite" cx="88" cy="52" r="5" fill={D} stroke="#fff" strokeWidth="2" />
        </g>
      </g>
    </Art>
  );
}

/** Full-stack products: the figures and bars come in, a pointer clicks the peak and its tooltip opens. */
const BARS: [number, number, string][] = [[34, 14, S], [44, 22, B], [54, 17, A], [64, 27, D], [74, 20, B]];
function Prod() {
  return (
    <Art id="prod">
      <g className="sv-l sv-l1">
        <rect x="8" y="12" width="80" height="60" rx="6" fill="#fff" stroke={S} />
        <path d="M8 18a6 6 0 0 1 6-6h68a6 6 0 0 1 6 6v4H8z" fill={B} />
        {[14, 20, 26].map((x) => <circle key={x} cx={x} cy="17" r="1.8" fill="#fff" fillOpacity=".8" />)}
        <rect x="13" y="27" width="15" height="40" rx="2" fill={T} />
        {[32, 38, 44].map((y) => <rect key={y} x="16" y={y} width="9" height="2.5" rx="1.25" fill={y === 32 ? B : S} />)}
        <rect x="32" y="27" width="24" height="10" rx="2" fill={T} />
        <rect x="60" y="27" width="24" height="10" rx="2" fill={T} />
        <rect className="sv-prod-kpi" x="35" y="31" width="14" height="2.5" rx="1.25" fill={B} />
        <rect className="sv-prod-kpi" style={o(0.22)} x="63" y="31" width="10" height="2.5" rx="1.25" fill={A} />
        {BARS.map(([x, h, c], i) => (
          <rect key={x} className="sv-prod-bar" style={o(i * 0.2)} x={x} y={67 - h} width="7" height={h} rx="1.5" fill={c} />
        ))}
        <path className="sv-hd" pathLength={1} d="M37.5 50L47.5 42L57.5 46.5L67.5 36.5L77.5 43" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        <path className="sv-hd" pathLength={1} d="M37.5 50L47.5 42L57.5 46.5L67.5 36.5L77.5 43" stroke={B} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="sv-l sv-l2">
        <circle className="sv-prod-rip" cx="68" cy="44" r="4" stroke={A} strokeWidth="1.5" fill="none" />
        <g className="sv-prod-tip">
          <rect x="58.5" y="29" width="18" height="8" rx="2" fill={D} />
          <path d="M65.5 37l2 2.4 2-2.4z" fill={D} />
          <rect x="61.5" y="32" width="12" height="2" rx="1" fill="#fff" />
        </g>
        <g transform="translate(68 44)">
          <g className="sv-prod-cur">
            <path d="M0 0v10l2.7-2.5 1.9 4.1 1.8-.8-1.9-4h3.7z" fill={D} stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </Art>
  );
}

/** Data and cloud engineering: the database pumps records into the cloud, which drops a batch into a queryable table. */
function Data() {
  return (
    <Art id="data">
      <g className="sv-l sv-l1">
        <path d="M39 44c12 0 14-8 21-8M75 39v7" stroke={S} strokeWidth="2" strokeDasharray="3 3" fill="none" />
        <path className="sv-data-cloud" d="M64 39h21a7 7 0 0 0 .5-14 10 10 0 0 0-19-3 8 8 0 0 0-2.5 17z" fill={T} stroke={S} />
      </g>
      <g className="sv-l sv-l2">
        <rect className="sv-data-pkt" x="37" y="41.5" width="5" height="5" rx="1" fill={A} />
        <rect className="sv-data-pkt" style={o(0.5)} x="37" y="41.5" width="5" height="5" rx="1" fill={B} />
        <rect className="sv-data-drop" x="72.5" y="38" width="5" height="5" rx="1" fill={B} />
        <g className="sv-data-db">
          <path d="M10 26v34c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5V26" fill={B} />
          <path d="M10 37c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5M10 48c0 3 6.3 5.5 14 5.5s14-2.5 14-5.5" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" fill="none" />
          <ellipse cx="24" cy="26" rx="14" ry="5.5" fill={S} />
          <rect x="13" y="30" width="3" height="30" rx="1.5" fill="#fff" fillOpacity=".16" />
        </g>
        <rect x="58" y="46" width="32" height="26" rx="3" fill="#fff" stroke={S} />
        <path d="M58 49a3 3 0 0 1 3-3h26a3 3 0 0 1 3 3v3H58z" fill={D} />
        {[56, 61.5, 67].map((y, i) => (
          <rect key={y} className="sv-data-row" style={o(i * 0.24)} x="62" y={y} width={i === 1 ? 18 : 24} height="2.5" rx="1.25" fill={S} />
        ))}
        <g className="sv-hp">
          <circle cx="88" cy="46" r="5.5" fill={B} stroke="#fff" strokeWidth="1.5" />
        </g>
        <path className="sv-hd" pathLength={1} d="M85.6 46.2l1.6 1.6 3.1-3.3" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Art>
  );
}

/** Mobile and offline apps: no signal, the form still fills and the pin drops, then the signal returns and the app syncs. */
function Mob() {
  return (
    <Art id="mob">
      <g className="sv-l sv-l1">
        {[[12, 6], [17, 10], [22, 14]].map(([x, h], i) => (
          <rect key={x} className="sv-mob-sig" style={o(i * 0.19)} x={x} y={32 - h} width="3.5" height={h} rx="1" fill={B} />
        ))}
        <path className="sv-mob-off" d="M23 8l4 4m0-4l-4 4" stroke={D} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <g className="sv-l sv-l2">
        <rect x="30" y="6" width="36" height="69" rx="7" fill={D} />
        <rect x="33.5" y="13" width="29" height="55" rx="3" fill="#fff" />
        <rect x="43" y="8.6" width="10" height="1.8" rx=".9" fill="#fff" fillOpacity=".4" />
        <rect x="36" y="16" width="24" height="18" rx="2" fill={T} />
        <path d="M36 28l8-5 6 4 10-7M44 16v18" stroke={S} strokeWidth="1.5" fill="none" />
        <path className="sv-mob-pin" d="M49 19.5a3.5 3.5 0 0 1 7 0c0 2.6-3.5 6-3.5 6s-3.5-3.4-3.5-6z" fill={B} />
        {[38, 46, 54].map((y, i) => (
          <g key={y}>
            <rect x="36" y={y} width="24" height="5.5" rx="1.5" fill={T} />
            <rect x="44" y={y + 1.75} width={[12, 14, 9][i]} height="2" rx="1" fill={S} />
            <g className="sv-mob-chk" style={o(i * 0.51)}>
              <rect x="36" y={y} width="5.5" height="5.5" rx="1.5" fill={B} />
              <path d={`M37.4 ${y + 2.9}l1.1 1.1 1.8-2`} stroke="#fff" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        ))}
      </g>
      <g className="sv-l sv-l3">
        <g transform="translate(70 21)">
          <circle className="sv-hd" pathLength={1} r="13.5" stroke={B} strokeWidth="1.4" />
          <g className="sv-mob-bdg">
            <circle r="10.5" fill={B} />
            <g className="sv-mob-spin">
              <path d="M-5.5 0a5.5 5.5 0 0 1 9.6-3.6M5.5 0a5.5 5.5 0 0 1-9.6 3.6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
              <path d="M4.6-6.4l-.3 3.2-3.2-.4M-4.6 6.4l.3-3.2 3.2.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </g>
          </g>
        </g>
      </g>
    </Art>
  );
}

/** Cloud and DevOps: containers land and stack, the pipeline turns once, and the deploy checks green. */
const TEETH = [0, 45, 90, 135, 180, 225, 270, 315];
function Ops() {
  return (
    <Art id="ops">
      <g className="sv-l sv-l1">
        {[[62, B], [49, S], [36, D]].map(([y, c], i) => (
          <g key={i} className={`sv-ops-c sv-ops-c${i + 1}`}>
            <rect x="10" y={y as number} width="36" height="11" rx="2" fill={c as string} />
            <path d={`M18 ${(y as number) + 2.5}v6M25 ${(y as number) + 2.5}v6M32 ${(y as number) + 2.5}v6M39 ${(y as number) + 2.5}v6`} stroke="#fff" strokeOpacity=".4" strokeWidth="1.5" />
          </g>
        ))}
        <path d="M48 56h8M68 41v8" stroke={S} strokeWidth="2" strokeDasharray="3 3" />
        <circle className="sv-ops-f1" cx="48" cy="56" r="1.8" fill={B} />
        <circle className="sv-ops-f2" cx="68" cy="41" r="1.8" fill={B} />
      </g>
      <g className="sv-l sv-l2">
        <g transform="translate(68 27)">
          <g className="sv-ops-gear">
            {TEETH.map((a) => <rect key={a} x="-2.6" y="-14" width="5.2" height="6" rx="1" fill={D} transform={`rotate(${a})`} />)}
            <circle r="10" fill={D} />
            <circle r="4" fill="#fff" />
          </g>
        </g>
        <circle className="sv-hd" pathLength={1} cx="68" cy="60" r="13.5" stroke={B} strokeWidth="1.4" />
        <g className="sv-ops-ok">
          <circle cx="68" cy="60" r="10" fill={B} />
          <circle className="sv-ops-wait" cx="68" cy="60" r="10" fill={G} />
          <path className="sv-ops-tick" pathLength={1} d="M63.5 60.5l3 3 6-6.5" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </g>
    </Art>
  );
}

/** Security and access: a scan sweeps the shield, the key verifies, the lock opens and access is granted. */
const SHIELD = 'M48 6l26 9v19c0 18-11 31-26 38-15-7-26-20-26-38V15z';
function Sec() {
  return (
    <Art id="sec">
      <defs><clipPath id="sv-shield"><path d={SHIELD} /></clipPath></defs>
      <g className="sv-l sv-l1">
        <g transform="translate(48 39) scale(1.14) translate(-48 -39)">
          <path className="sv-hd" pathLength={1} d={SHIELD} stroke={B} strokeWidth="1.25" strokeLinejoin="round" />
        </g>
        <path className="sv-sec-ring" d={SHIELD} stroke={B} strokeWidth="2" fill="none" strokeLinejoin="round" />
        <path d={SHIELD} fill={B} />
        <path d="M48 13l19 6.5v14c0 13-8 23-19 28.5-11-5.5-19-15.5-19-28.5v-14z" fill="#3D74FF" />
        <g clipPath="url(#sv-shield)">
          <g className="sv-sec-scan">
            <rect x="20" y="0" width="56" height="8" fill="#9DBBFF" fillOpacity=".28" />
            <rect x="20" y="8" width="56" height="2.5" fill="#9DBBFF" />
          </g>
        </g>
      </g>
      <g className="sv-l sv-l2">
        <path className="sv-sec-shk" d="M41.5 37v-5a6.5 6.5 0 0 1 13 0v5" stroke="#fff" strokeWidth="3.4" fill="none" />
        <rect x="37" y="36" width="22" height="17" rx="3" fill="#fff" />
        <circle className="sv-sec-key" cx="48" cy="44" r="5" fill={A} />
        <circle cx="48" cy="43" r="2.6" fill={D} />
        <rect x="47" y="44" width="2" height="5" rx="1" fill={D} />
        <g className="sv-sec-ok">
          <circle cx="72" cy="62" r="8" fill={D} stroke="#fff" strokeWidth="2" />
          <path className="sv-sec-tick" pathLength={1} d="M68.6 62.2l2.3 2.3 4.4-4.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      </g>
    </Art>
  );
}

/** Databases and performance: the needle dips, then climbs with the arc and settles, while query time drops. */
function Perf() {
  return (
    <Art id="perf">
      <g className="sv-l sv-l1">
        <path className="sv-hd" pathLength={1} d="M9 56a39 39 0 0 1 78 0" stroke={A} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M16 56a32 32 0 0 1 64 0" stroke={T} strokeWidth="9" strokeLinecap="round" fill="none" />
        <path className="sv-perf-arc" d="M16 56a32 32 0 0 1 64 0" stroke={B} strokeWidth="9" strokeLinecap="round" fill="none" pathLength={1} />
        {[-60, -30, 0, 30, 60].map((a) => (
          <rect key={a} x="47.2" y="30" width="1.6" height="4" rx=".8" fill={S} transform={`rotate(${a} 48 56)`} />
        ))}
        <rect x="20" y="68" width="56" height="5" rx="2.5" fill={T} />
        <rect className="sv-perf-bar" x="20" y="68" width="56" height="5" rx="2.5" fill={D} />
      </g>
      <g className="sv-l sv-l2">
        <g transform="translate(48 56)">
          <path className="sv-perf-needle" d="M-2.2 0L0-26 2.2 0z" fill={D} />
          <g className="sv-perf-hub">
            <circle r="4.2" fill={D} />
            <circle r="1.6" fill="#fff" />
          </g>
        </g>
      </g>
    </Art>
  );
}

const ART: Record<Id, () => JSX.Element> = { ml: ML, rag: RAG, prod: Prod, data: Data, mob: Mob, ops: Ops, sec: Sec, perf: Perf };

export default function ServiceSpot({ id }: { id: Id }) {
  const C = ART[id];
  return <C />;
}
