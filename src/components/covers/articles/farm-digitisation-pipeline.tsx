'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL, NODE_FILL_2, Panel, Ping, ROSE, Sweep, Tag, TEXT, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const INK = '#FFFFFF';
const WHITE = '#0B1426';

/* Seven parcels tiling a 120x100 box, as closed path strings so CC.draw can trace them. */
const PARCELS = [
  'M4 4L52 6L48 44L4 40Z',
  'M52 6L116 4L116 40L48 44Z',
  'M4 40L48 44L44 72L4 68Z',
  'M48 44L116 40L116 70L84 74L44 72Z',
  'M4 68L44 72L40 96L4 96Z',
  'M44 72L84 74L88 96L40 96Z',
  'M84 74L116 70L116 96L88 96Z',
];
const VERTICES: [number, number][] = [[4, 4], [52, 6], [116, 4], [4, 40], [48, 44], [116, 40], [4, 68], [44, 72], [84, 74], [116, 70], [4, 96], [40, 96], [88, 96], [116, 96]];
const GPS_TRACK = 'M4 40L48 44L44 72L4 68Z';
const MODEL_MERGED = 'M48 44L116 40L116 70L84 74L88 96L40 96L44 72Z';

const pick = <T,>(v: T | T[], i: number): T => (Array.isArray(v) ? v[i % v.length] : v) as T;

interface ParcelsProps {
  x: number; y: number; s?: number;
  fill?: string | string[]; fillOpacity?: number | number[];
  stroke?: string; strokeOpacity?: number; dashed?: boolean; omit?: number[];
}
function Parcels({ x, y, s = 1, fill = 'none', fillOpacity = 0.2, stroke = LINE, strokeOpacity = 1, dashed, omit = [] }: ParcelsProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={stroke} strokeOpacity={strokeOpacity} strokeWidth={1.25} strokeLinejoin="round" strokeDasharray={dashed ? '3 3' : undefined}>
      {PARCELS.map((d, i) => (omit.includes(i) ? null : <path key={i} d={d} fill={pick(fill, i)} fillOpacity={pick(fillOpacity, i)} vectorEffect="non-scaling-stroke" />))}
    </g>
  );
}

function Cylinder({ cx, top, w = 56, h = 32 }: { cx: number; top: number; w?: number; h?: number }) {
  const rx = w / 2;
  return (
    <g fill={NODE_FILL} stroke={ACCENT} strokeOpacity={0.5} strokeWidth={1.25}>
      <path d={`M${cx - rx} ${top}v${h}q${rx} 10 ${w} 0V${top}`} />
      <ellipse cx={cx} cy={top} rx={rx} ry={5} />
    </g>
  );
}

function Doc({ x, y, w, h, f = 10 }: { x: number; y: number; w: number; h: number; f?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={NODE_FILL} stroke={LINE} strokeWidth={1.25} strokeLinejoin="round">
      <path d={`M0 0h${w - f}l${f} ${f}v${h - f}H0z`} />
      <path d={`M${w - f} 0v${f}h${f}`} fill="none" />
    </g>
  );
}

function Check({ x, y, tone = GREEN }: { x: number; y: number; tone?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={tone} fillOpacity={0.14} stroke={tone} strokeOpacity={0.6} strokeWidth={1.25} />
      <path d={`M${x - 3} ${y}l2 2.5 4.5-5`} fill="none" stroke={tone} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/* Four source glyphs drawn inside a 48x40 box at the given origin. */
function SourceGlyph({ kind, x, y, s = 0.4 }: { kind: 'gps' | 'scan' | 'operator' | 'model'; x: number; y: number; s?: number }) {
  if (kind === 'gps') {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Parcels x={0} y={0} stroke={LINE_SOFT} />
        <path d={GPS_TRACK} fill={ACCENT} fillOpacity={0.15} stroke={ACCENT} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {[[4, 40], [48, 44], [44, 72], [4, 68], [26, 42], [46, 58], [24, 70], [4, 54]].map(([px, py]) => (
          <circle key={`${px}-${py}`} cx={px} cy={py} r={2 / s} fill={ACCENT} />
        ))}
      </g>
    );
  }
  if (kind === 'scan') {
    return (
      <g transform={`translate(${x} ${y}) scale(${s}) rotate(-7 60 50)`}>
        <rect x={-4} y={-4} width={128} height={108} fill={AMBER} fillOpacity={0.1} stroke={AMBER} strokeOpacity={0.5} strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
        <Parcels x={0} y={0} stroke={AMBER} strokeOpacity={0.7} />
      </g>
    );
  }
  if (kind === 'operator') {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <Parcels x={0} y={0} stroke={LINE_SOFT} />
        <Parcels x={5} y={4} stroke={TEXT} strokeOpacity={0.8} dashed omit={[3, 5]} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Parcels x={0} y={0} fill={GREEN} fillOpacity={[0.3, 0.18, 0.24, 0, 0.2, 0, 0.26]} stroke={GREEN} strokeOpacity={0.7} omit={[3, 5]} />
      <path d={MODEL_MERGED} fill={GREEN} fillOpacity={0.34} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1.25} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/* A token riding a connector once at `at` seconds; the path is relative to (x, y). */
function Pulse({ x, y, path, at, t = 0.6, tone = ACCENT }: { x: number; y: number; path: string; at: number; t?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Token d={path} at={at} t={t} tone={tone} />
    </g>
  );
}

const SOURCES: { kind: 'gps' | 'scan' | 'operator' | 'model'; name: string; note: string }[] = [
  { kind: 'gps', name: 'GPS survey tracks', note: 'walked, GNSS' },
  { kind: 'scan', name: 'Cadastral scans', note: 'GCP warped' },
  { kind: 'operator', name: 'Operator polygons', note: 'EPSG:3857' },
  { kind: 'model', name: 'Model boundaries', note: 'model raster' },
];

/* Cover: four sources -> conflate -> review -> versioned parcel layer, PostGIS and client GIS.
   11.2 s timeline: the four sources arrive one by one, conflation scans them, review signs off, then the parcel layer
   is written (outlines trace, fills settle), gets its stable ID and versions out to PostGIS and client GIS. */
const LAYER_FILL = [0.26, 0.16, 0.22, 0.3, 0.14, 0.2, 0.24];
const Cover: CoverComponent = ({ uid, title, className }) => {
  const rows = [68, 116, 164, 212];
  const targets = [140, 152, 168, 180];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[340, 168, 220]} loop={11.2}>
      <text {...caption} x={40} y={44}>Four sources</text>
      <text {...caption} x={600} y={44} textAnchor="end">Versioned parcels</text>

      {SOURCES.map((s, i) => (
        <g key={s.kind}>
          <Panel x={40} y={rows[i]} w={96} h={40} />
          <Focus x={40} y={rows[i]} w={96} h={40} at={0.1 + i * 0.2} t={0.6} />
          <SourceGlyph kind={s.kind} x={47} y={rows[i] + 4} s={0.3} />
          <text {...mono} x={90} y={rows[i] + 24} fill={TEXT_MUTED}>{['GPS', 'Scan', 'Drawn', 'Model'][i]}</text>
          <Edge d={`M136 ${rows[i] + 20}L176 ${targets[i]}`} />
          <Token d={`M136 ${rows[i] + 20}L176 ${targets[i]}`} at={0.3 + i * 0.2} t={0.6} />
        </g>
      ))}

      <Panel x={176} y={124} w={96} h={72} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={176} y={124} w={96} h={72} at={1} t={1.45} />
      <Sweep uid={uid} x={177} y={125} w={94} h={70} at={1.25} t={1.05} />
      <text {...label} x={224} y={150} textAnchor="middle">Conflate</text>
      <text {...caption} x={224} y={166} textAnchor="middle">IoU clusters</text>
      <text {...caption} x={224} y={180} textAnchor="middle">confidence</text>
      <Edge d="M272 160H304" uid={uid} />
      <Token d="M272 160H304" at={2.45} t={0.4} />

      <Panel x={304} y={136} w={80} h={48} />
      <Focus x={304} y={136} w={80} h={48} at={2.8} t={1} tone={AMBER} />
      <text {...label} x={336} y={164} textAnchor="middle">Review</text>
      <g className={CC.pop} style={cue(3.3)}><Check x={368} y={160} tone={AMBER} /></g>
      <Edge d="M384 160H416" uid={uid} />
      <Token d="M384 160H416" at={3.9} t={0.4} tone={GREEN} />

      <Panel x={416} y={68} w={184} h={152} />
      <g transform="translate(430 78) scale(1.2)" strokeLinejoin="round">
        {PARCELS.map((d) => <path key={`g${d}`} d={d} fill="none" stroke={LINE_SOFT} strokeWidth={1} />)}
        {PARCELS.map((d, i) => <path key={`f${d}`} d={d} fill={GREEN} fillOpacity={LAYER_FILL[i]} stroke={INK} strokeOpacity={0.8} strokeWidth={1} className={CC.fade} style={cue(4.65 + i * 0.12, 0.7)} />)}
        {PARCELS.map((d, i) => <path key={`o${d}`} d={d} pathLength={1} fill="none" stroke={ACCENT} strokeWidth={1.25} className={CC.draw} style={cue(4.3 + i * 0.12, 0.75)} />)}
      </g>
      <g className={CC.pop} style={cue(5.5)}>
        <rect x={526} y={200} width={66} height={16} rx={4} fill={INK} stroke={LINE_SOFT} />
        <text {...mono} x={559} y={211} textAnchor="middle" fill={WHITE}>P-0412 v2</text>
      </g>

      <Edge d="M452 220V240" uid={uid} />
      <Token d="M452 220V240" at={5.95} t={0.35} tone={GREEN} />
      <Cylinder cx={452} top={248} />
      <Ping cx={452} cy={256} r={10} at={6.3} tone={GREEN} />
      <text {...caption} x={452} y={304} textAnchor="middle">PostGIS</text>
      <Edge d="M540 220V236" uid={uid} />
      <Token d="M540 220V236" at={5.95} t={0.35} tone={GREEN} />
      <Doc x={520} y={240} w={40} h={44} />
      <Ping cx={540} cy={262} r={10} at={6.3} tone={GREEN} />
      <text {...caption} x={540} y={304} textAnchor="middle">Client GIS</text>

      <Tag x={40} y={300} text="EPSG:32643" />
      <Tag x={116} y={300} text="IoU clusters" tone="accent" />
      <Tag x={203} y={300} text="Human review" tone="amber" />
      <Tag x={290} y={300} text="Stable IDs" tone="green" />
    </CoverFrame>
  );
};

/* Figure: four sources clustered by IoU and merged into one confidence-tinted parcel layer.
   9.6 s timeline: each source lights and sends its candidates, conflation works and scans the clusters, the merged
   result leaves for the layer, parcel outlines trace in one by one while the confidence tints settle, and the merged
   model boundary that needs review appears last. */
const Conflation: CoverComponent = ({ uid, title, className }) => {
  const rows = [64, 128, 192, 256];
  const targets = [156, 168, 192, 204];
  const tones = [GREEN, GREEN, AMBER, GREEN, GREEN, ROSE, GREEN];
  const alphas = [0.28, 0.18, 0.26, 0.32, 0.16, 0.3, 0.22];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[304, 180, 200]} loop={9.6}>
      <text {...caption} x={32} y={44}>Candidates by source</text>
      <text {...caption} x={608} y={44} textAnchor="end">One parcel layer</text>

      {SOURCES.map((s, i) => (
        <g key={s.kind}>
          <Panel x={32} y={rows[i]} w={160} h={56} />
          <Focus x={32} y={rows[i]} w={160} h={56} at={0.1 + i * 0.2} t={0.6} />
          <SourceGlyph kind={s.kind} x={40} y={rows[i] + 8} />
          <text {...caption} x={96} y={rows[i] + 24} fill={TEXT}>{s.name}</text>
          <text {...mono} x={96} y={rows[i] + 40} fill={TEXT_MUTED}>{s.note}</text>
          <Edge d={`M192 ${rows[i] + 28}L256 ${targets[i]}`} />
          <Pulse x={192} y={rows[i] + 28} path={`M0 0 L64 ${targets[i] - rows[i] - 28}`} at={0.3 + i * 0.2} />
        </g>
      ))}

      <Panel x={256} y={136} w={104} h={88} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={256} y={136} w={104} h={88} at={1.1} t={1.6} />
      <Sweep uid={uid} x={257} y={137} w={102} h={86} at={1.35} t={1.05} />
      <text {...label} x={308} y={160} textAnchor="middle">Conflate</text>
      <text {...mono} x={308} y={178} textAnchor="middle" fill={TEXT_MUTED}>IoU &gt;= 0.35</text>
      <text {...caption} x={308} y={194} textAnchor="middle">union-find</text>
      <text {...caption} x={308} y={208} textAnchor="middle">pick one, keep rest</text>
      <Edge d="M360 180H400" uid={uid} />
      <Pulse x={360} y={180} path="M0 0 L40 0" at={2.55} t={0.45} tone={GREEN} />

      <Panel x={400} y={64} w={208} h={208} />
      <g className={CC.fade} style={cue(3.35, 1)}>
        <Parcels x={412} y={74} s={1.55} fill={tones} fillOpacity={alphas} stroke={INK} strokeOpacity={0.8} />
      </g>
      <g transform="translate(412 74) scale(1.55)" fill="none" stroke={ACCENT} strokeWidth={1.5} strokeLinejoin="round">
        {PARCELS.map((d, i) => <path key={d} d={d} pathLength={1} vectorEffect="non-scaling-stroke" className={CC.draw} style={cue(3 + i * 0.12, 0.7)} />)}
      </g>
      <g className={CC.fade} style={cue(4.5, 0.6)}>
        <path d={MODEL_MERGED} transform="translate(412 74) scale(1.55)" fill="none" stroke={ROSE} strokeWidth={1.25} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
      </g>
      {[[GREEN, 'high'], [AMBER, 'margin'], [ROSE, 'review']].map(([tone, name], i) => (
        <g key={name}>
          <rect x={412 + i * 64} y={248} width={12} height={8} rx={2} fill={tone} fillOpacity={0.6} />
          <text {...caption} x={430 + i * 64} y={256}>{name}</text>
        </g>
      ))}

      <Tag x={256} y={316} text="IoU clusters" tone="accent" />
      <Tag x={344} y={316} text="Source priors" />
      <Tag x={438} y={316} text="Alternates kept" tone="green" />
    </CoverFrame>
  );
};

/* Figure: review queue -> reviewer decision -> version ledger, with the audit loop back to the queue.
   10.4 s timeline: the queue is scanned and its top item picked, the reviewer compares survey and model and accepts,
   the decision is written to the ledger (new versions, lineage nodes), and a field audit sample rides back into the
   queue. */
const ReviewVersioning: CoverComponent = ({ uid, title, className }) => {
  const queue: [string, string, 'accent' | 'amber' | 'rose' | 'muted'][] = [
    ['P-0412', 'margin 0.03', 'amber'],
    ['P-0417', '2 farmers', 'accent'],
    ['P-0433', 'invalid ring', 'rose'],
    ['P-0451', 'sliver', 'rose'],
    ['P-0466', 'no support', 'amber'],
    ['P-0470', 'audit diff', 'accent'],
  ];
  const ledger: [string, string, string][] = [
    ['P-0412', 'v1', 'conflate'],
    ['P-0412', 'v2', 'review'],
    ['P-0412', 'v3', 'split'],
    ['P-0910', 'v1', 'child'],
  ];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={10.4}>
      <defs>
        <clipPath id={`${uid}-queue`}><rect x={33} y={61} width={174} height={230} rx={8} /></clipPath>
      </defs>
      <text {...caption} x={32} y={44}>Review queue</text>
      <text {...caption} x={320} y={44} textAnchor="middle">Reviewer decision</text>
      <text {...caption} x={608} y={44} textAnchor="end">Version ledger</text>

      <Panel x={32} y={60} w={176} h={232} />
      <Sweep uid={uid} x={33} y={61} w={174} h={230} at={0.1} t={1.2} vertical />
      <g clipPath={`url(#${uid}-queue)`}>
        <rect x={33} y={61} width={174} height={30} fill={ACCENT} fillOpacity={0.12} className={CC.flash} style={cue(1.1, 1)} />
      </g>
      {queue.map(([id, reason, tone], i) => (
        <g key={id}>
          <text {...mono} x={44} y={88 + i * 36} fill={WHITE}>{id}</text>
          <Tag x={100} y={85 + i * 36} text={reason} tone={tone} />
          {i < queue.length - 1 && <path d={`M40 ${100 + i * 36}H200`} stroke={LINE_SOFT} />}
        </g>
      ))}

      <Edge d="M208 176H248" uid={uid} />
      <Pulse x={208} y={176} path="M0 0 L40 0" at={1.6} t={0.45} />

      <Panel x={248} y={96} w={144} h={160} />
      <Focus x={248} y={96} w={144} h={160} at={2} t={1.8} />
      <text {...label} x={260} y={116}>Reviewer</text>
      <Tag x={344} y={112} text="QGIS" tone="accent" />
      <g transform="translate(268 128) scale(0.9)">
        <path d={PARCELS[3]} fill={GREEN} fillOpacity={0.2} stroke={GREEN} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <path d={PARCELS[5]} fill={GREEN} fillOpacity={0.12} stroke={GREEN} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        <g className={CC.fade} style={cue(2.3, 0.6)}>
          <path d={MODEL_MERGED} transform="translate(5 3)" fill="none" stroke={AMBER} strokeWidth={1.25} strokeDasharray="3 3" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </g>
      </g>
      <text {...caption} x={260} y={172} fill={GREEN}>survey</text>
      <text {...caption} x={260} y={186} fill={AMBER}>model</text>
      <g className={CC.pop} style={cue(3.2)}><Check x={382} y={150} /></g>
      <text {...caption} x={320} y={242} textAnchor="middle">accept · switch · redraw</text>

      <Edge d="M392 176H432" uid={uid} />
      <Pulse x={392} y={176} path="M0 0 L40 0" at={3.5} t={0.45} tone={GREEN} />

      <Panel x={432} y={60} w={176} h={232} />
      <text {...mono} x={444} y={80} fill={TEXT_MUTED}>parcel_id</text>
      <text {...mono} x={520} y={80} fill={TEXT_MUTED}>ver</text>
      <text {...mono} x={552} y={80} fill={TEXT_MUTED}>by</text>
      <path d="M440 88H600" stroke={LINE_SOFT} />
      {ledger.map(([id, ver, by], i) => (
        <g key={`${id}-${ver}`} className={i ? CC.rise : undefined} style={i ? cue(3.85 + i * 0.15) : undefined}>
          <text {...mono} x={444} y={106 + i * 22} fill={WHITE}>{id}</text>
          <text {...mono} x={520} y={106 + i * 22} fill={ACCENT}>{ver}</text>
          <text {...mono} x={552} y={106 + i * 22} fill={TEXT_MUTED}>{by}</text>
        </g>
      ))}
      <path d="M440 196H600" stroke={LINE_SOFT} />
      <text {...caption} x={444} y={214}>lineage</text>
      <g fill={NODE_FILL_2} stroke={ACCENT} strokeWidth={1.25}>
        <path d="M460 240H500M520 240H556M572 240L588 258M572 240L588 222" fill="none" stroke={LINE} strokeDasharray="4 4" />
        <circle cx={452} cy={240} r={6} />
        <circle cx={508} cy={240} r={6} className={CC.pop} style={cue(4.05)} />
        <circle cx={564} cy={240} r={6} className={CC.pop} style={cue(4.25)} />
        <circle cx={594} cy={222} r={5} stroke={GREEN} className={CC.pop} style={cue(4.45)} />
        <circle cx={594} cy={258} r={5} stroke={GREEN} className={CC.pop} style={cue(4.55)} />
      </g>
      <text {...mono} x={452} y={264} textAnchor="middle" fill={TEXT_MUTED}>v1</text>
      <text {...mono} x={508} y={264} textAnchor="middle" fill={TEXT_MUTED}>v2</text>
      <text {...mono} x={564} y={264} textAnchor="middle" fill={TEXT_MUTED}>v3</text>
      <text {...caption} x={520} y={284} textAnchor="middle">split: children get new ids</text>

      <Edge d="M520 292V318H120V296" uid={uid} dashed />
      <Token d="M520 292V318H120V296" at={5} t={1.4} tone={GREEN} />
      <Ping cx={120} cy={296} r={6} at={6.4} tone={GREEN} />
      <text {...caption} x={320} y={332} textAnchor="middle">field audit sample re-enters the queue</text>
    </CoverFrame>
  );
};

/* Figure: scanned sheet pinned by GCPs and warped, every source reprojected to EPSG:32643.
   9.6 s timeline: each ground control point is pinned to its target, the sheet is warped, it joins the other inputs
   in the one working CRS, and the sources land in the aligned grid one after another (sheet, operator, model
   outlines tracing, GPS track). */
const CrsAlignment: CoverComponent = ({ uid, title, className }) => {
  const gcp: [number, number][] = [[76, 122], [187, 110], [196, 198], [85, 210]];
  const target: [number, number][] = [[80, 116], [192, 116], [192, 204], [80, 204]];
  const inputs: [string, string][] = [['4326', 'GPS tracks'], ['3857', 'operator'], ['affine', 'GeoTIFF']];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={9.6}>
      <text {...caption} x={32} y={44}>Scanned sheet, ground control points</text>
      <text {...caption} x={608} y={44} textAnchor="end">Aligned in EPSG:32643</text>

      <Panel x={32} y={64} w={208} h={192} />
      <g transform="rotate(-6 136 160)">
        <rect x={64} y={100} width={144} height={120} fill={AMBER} fillOpacity={0.08} stroke={AMBER} strokeOpacity={0.5} strokeWidth={1.25} />
        <Parcels x={76} y={110} stroke={AMBER} strokeOpacity={0.7} />
      </g>
      {gcp.map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke={AMBER} strokeWidth={1.25} />
          <path d={`M${x} ${y}L${target[i][0]} ${target[i][1]}`} pathLength={1} stroke={ACCENT} strokeWidth={1.25} className={CC.draw} style={cue(0.3 + i * 0.2, 0.6)} />
          <circle cx={target[i][0]} cy={target[i][1]} r={3} fill={ACCENT} className={CC.pop} style={cue(0.85 + i * 0.2)} />
        </g>
      ))}
      <Sweep uid={uid} x={33} y={65} w={206} h={190} at={1.75} t={1.1} />
      <text {...mono} x={44} y={244} fill={TEXT_MUTED}>gdalwarp -tps</text>
      <text {...caption} x={228} y={244} textAnchor="end">residuals per sheet</text>

      <Edge d="M240 160H272" uid={uid} />
      <Pulse x={240} y={160} path="M0 0 L32 0" at={2.8} t={0.4} tone={AMBER} />

      <Panel x={272} y={104} w={128} h={112} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={272} y={104} w={128} h={112} at={3.1} t={1.2} />
      <text {...label} x={336} y={124} textAnchor="middle">One working CRS</text>
      {inputs.map(([code, name], i) => (
        <g key={code} className={CC.rise} style={cue(3.2 + i * 0.12)}>
          <text {...mono} x={284} y={148 + i * 18} fill={TEXT_MUTED}>{code}</text>
          <text {...caption} x={324} y={148 + i * 18}>{name}</text>
        </g>
      ))}
      <path d="M284 194H388" stroke={LINE_SOFT} />
      <g className={CC.fade} style={cue(3.75, 0.5)}>
        <text {...mono} x={336} y={208} textAnchor="middle" fill={ACCENT}>UTM 43N, metres</text>
      </g>

      <Edge d="M400 160H432" uid={uid} />
      <Pulse x={400} y={160} path="M0 0 L32 0" at={4.3} t={0.4} tone={GREEN} />

      <Panel x={432} y={64} w={176} h={192} />
      <g stroke={LINE_SOFT} strokeWidth={1}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={`v${i}`} d={`M${448 + i * 24} 72V248`} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={`h${i}`} d={`M440 ${80 + i * 24}H600`} />)}
      </g>
      <g className={CC.fade} style={cue(4.6, 0.6)}>
        <Parcels x={452} y={84} s={1.2} stroke={AMBER} strokeOpacity={0.45} />
      </g>
      <g className={CC.fade} style={cue(4.75, 0.6)}>
        <Parcels x={452} y={84} s={1.2} stroke={TEXT} strokeOpacity={0.5} dashed omit={[3, 5]} />
      </g>
      <g transform="translate(452 84) scale(1.2)" fill="none" stroke={GREEN} strokeWidth={1.5} strokeLinejoin="round">
        {PARCELS.map((d, i) => <path key={d} d={d} pathLength={1} vectorEffect="non-scaling-stroke" className={CC.draw} style={cue(4.9 + i * 0.12, 0.7)} />)}
      </g>
      <g className={CC.fade} style={cue(5.3, 0.6)}>
        <path d={GPS_TRACK} transform="translate(452 84) scale(1.2)" fill={ACCENT} fillOpacity={0.14} stroke={ACCENT} strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </g>
      {VERTICES.map(([vx, vy]) => <circle key={`${vx}-${vy}`} cx={452 + vx * 1.2} cy={84 + vy * 1.2} r={1.6} fill={WHITE} fillOpacity={0.8} />)}
      <text {...caption} x={444} y={240} fill={ACCENT}>GPS</text>
      <text {...caption} x={476} y={240} fill={TEXT}>operator</text>
      <text {...caption} x={528} y={240} fill={GREEN}>model</text>
      <text {...caption} x={596} y={240} textAnchor="end" fill={AMBER}>sheet</text>

      <Tag x={32} y={288} text="Ground control points" tone="amber" />
      <Tag x={170} y={288} text="Thin plate spline" />
      <Tag x={285} y={288} text="Metric CRS for area" tone="accent" />
      <Tag x={411} y={288} text="Residual check" tone="green" />
    </CoverFrame>
  );
};

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'farm-digitisation-pipeline/conflation': Conflation,
  'farm-digitisation-pipeline/review-versioning': ReviewVersioning,
  'farm-digitisation-pipeline/crs-alignment': CrsAlignment,
};
