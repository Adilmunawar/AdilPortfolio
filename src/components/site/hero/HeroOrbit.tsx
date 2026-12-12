/**
 * Hero motion layer (server component, static markup): an Earth observation pass behind the portrait.
 * A field parcel mosaic sits in a plane rotated like a descending orbit's ground track. A pushbroom scan line
 * crosses the swath at constant speed, and a trailing wipe swaps the raw imagery look for crisp vector parcels.
 * Every SVG is painted once; only HTML wrappers move (transform and opacity), styled in src/app/css/hero-motion.css.
 * Geometry is generated from a fixed seed at build time, so server and client markup always match.
 */

const VW = 520, VH = 1100;          // plane frame: the ground track runs along +y
const SW0 = 140, SW1 = 380;         // swath edges in the plane frame (kept in sync with hero-motion.css)

type Pt = [number, number];
type Parcel = { pts: Pt[]; tint: number; rows: 0 | 1 | 2; cls: number };

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function build(): Parcel[] {
  const r = rng(20261212);
  const steps = (max: number, lo: number, hi: number) => {
    const out = [-30];
    while (out[out.length - 1] < max + 20) out.push(out[out.length - 1] + lo + r() * (hi - lo));
    return out;
  };
  const xs = steps(VW, 74, 116), ys = steps(VH, 72, 128);
  // Shared, jittered lattice vertices so neighbouring fields tile without gaps or overlaps.
  const P: Pt[][] = xs.map((x, i) => ys.map((y, j) => {
    const edge = i === 0 || j === 0 || i === xs.length - 1 || j === ys.length - 1;
    return [x + (edge ? 0 : (r() - 0.5) * 22), y + (edge ? 0 : (r() - 0.5) * 16)] as Pt;
  }));
  const out: Parcel[] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1];
      const w = b[0] - a[0], h = d[1] - a[1];
      const roll = r(), n = roll < 0.18 ? 3 : roll < 0.58 ? 2 : 1;
      const across = w > h * 0.82;  // split the wider side so strips come out long and narrow, like real holdings
      let prev = 0;
      for (let k = 1; k <= n; k++) {
        const t = k === n ? 1 : k / n + (r() - 0.5) * 0.14;
        const pts: Pt[] = across
          ? [lerp(a, b, prev), lerp(a, b, t), lerp(d, c, t), lerp(d, c, prev)]
          : [lerp(a, d, prev), lerp(b, c, prev), lerp(b, c, t), lerp(a, d, t)];
        prev = t;
        const long = across ? (n > 1 ? 2 : 1) : (n > 1 ? 1 : 2);
        out.push({ pts, tint: Math.floor(r() * 5), rows: r() < 0.45 ? (long as 1 | 2) : 0, cls: r() < 0.34 ? 1 : r() < 0.2 ? 2 : 0 });
      }
    }
  }
  return out;
}

/** Inset toward the centroid: the thin gaps read as field margins and farm tracks. */
function d(pts: Pt[], inset: number) {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return 'M' + pts.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, len = Math.hypot(dx, dy) || 1, k = Math.max(0, (len - inset) / len);
    return `${Math.round(cx + dx * k)} ${Math.round(cy + dy * k)}`;
  }).join('L') + 'Z';
}

const PARCELS = build();
const inSwath = (p: Parcel) => p.pts.some(([x]) => x > SW0 - 4) && p.pts.some(([x]) => x < SW1 + 4);
const group = <T,>(key: (p: Parcel) => T, list: Parcel[], inset: number) => {
  const m = new Map<T, string>();
  for (const p of list) m.set(key(p), (m.get(key(p)) ?? '') + d(p.pts, inset));
  return m;
};
const TINTS = ['#E3E9F3', '#DAE3F0', '#E9EEF5', '#D2DCEC', '#E6ECF4'];
const IMG = group((p) => p.tint, PARCELS, 1.2);
const ROWS = group((p) => p.rows, PARCELS.filter((p) => p.rows), 1.2);
const VEC = group((p) => p.cls, PARCELS.filter(inSwath), 2.6);
const VEC_FILL = ['#F7F9FC', '#DCE6FF', '#EEF3FF'];

export default function HeroOrbit() {
  return (
    <div className="hm" aria-hidden="true">
      <div className="hm-par">
        <div className="hm-plane">
          <svg className="hm-img" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" focusable="false">
            <defs>
              <pattern id="hm-r1" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 2.5H5" stroke="#C6D1E3" strokeWidth=".7" /></pattern>
              <pattern id="hm-r2" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M2.5 0V5" stroke="#C6D1E3" strokeWidth=".7" /></pattern>
              {/* Soft strip edges across the track, so the plane never shows a hard border. Painted once (static SVG). */}
              <linearGradient id="hm-fx" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={VW} y2="0">
                <stop offset="0" stopColor="#000" /><stop offset=".22" stopColor="#fff" /><stop offset=".78" stopColor="#fff" /><stop offset="1" stopColor="#000" />
              </linearGradient>
              <mask id="hm-m" maskUnits="userSpaceOnUse" x="0" y="0" width={VW} height={VH}><rect width={VW} height={VH} fill="url(#hm-fx)" /></mask>
            </defs>
            <g mask="url(#hm-m)">
              {Array.from(IMG, ([t, path]) => <path key={t} d={path} fill={TINTS[t]} />)}
              {Array.from(ROWS, ([o, path]) => <path key={o} className="hm-rows" d={path} fill={`url(#hm-r${o})`} />)}
            </g>
          </svg>
          <div className="hm-wipe">
            <div className="hm-vec">
              <svg viewBox={`${SW0} 0 ${SW1 - SW0} ${VH}`} preserveAspectRatio="none" focusable="false">
                {Array.from(VEC, ([c, path]) => (
                  <path key={c} d={path} fill={VEC_FILL[c]} stroke="#1F5EFF" strokeOpacity=".62" strokeWidth="1.1" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
            </div>
          </div>
          <div className="hm-swath"><i /></div>
          <div className="hm-scan"><b /></div>
        </div>
      </div>
      <div className="hm-fade" />
    </div>
  );
}
