'use client';
import { ACCENT, AMBER, ANIM, caption, CoverFrame, delay, Edge, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL, Panel, ROSE, Tag, TEXT, type CoverComponent } from '../shared';

const INK = '#FFFFFF';
const ndviAt = (d: number) => 0.12 + 0.6 * Math.exp(-(((d-70) / 32) ** 2)) + 0.55 * Math.exp(-(((d-255) / 38) ** 2));

/* One 12 s loop per scene: s2-run moves during the first 25%, s2-on traces draw over the first 20%, on and grow layers hold until 50%. */
const S2 = { on: 's2-on', flash: 's2-flash', run: 's2-run', grow: 's2-grow' } as const;
const DRAW = 2400;
const STYLE = `
@keyframes s2-on { 0% { opacity: 0; stroke-dashoffset: 1; } 2% { opacity: 1; } 20% { stroke-dashoffset: 0; } 50% { opacity: 1; } 52%, 100% { opacity: 0; stroke-dashoffset: 0; } }
@keyframes s2-flash { 0% { opacity: 0; } 1%, 7% { opacity: 1; } 8%, 100% { opacity: 0; } }
@keyframes s2-run { 0% { offset-distance: 0%; opacity: 0; } 1% { opacity: 1; } 24% { opacity: 1; } 25%, 100% { offset-distance: 100%; opacity: 0; } }
@keyframes s2-grow { 0% { transform: scaleX(0); opacity: 1; } 6% { transform: scaleX(1); } 50% { opacity: 1; } 52%, 100% { transform: scaleX(1); opacity: 0; } }
.s2-run, .s2-flash { opacity: 0; }
.s2-grow { transform-box: fill-box; transform-origin: left center; }
@media all{
  .cover-live .s2-on { animation: s2-on 12s linear infinite both; }
  .cover-live .s2-flash { animation: s2-flash 12s linear infinite both; }
  .cover-live .s2-run { animation: s2-run 12s linear infinite both; }
  .cover-live .s2-grow { animation: s2-grow 12s cubic-bezier(0.16, 1, 0.3, 1) infinite both; }
}
@media (prefers-reduced-motion: reduce) { .s2-on, .s2-flash, .s2-run, .s2-grow { animation: none !important; } }
`;

/* Dashes flow along a connector for under a second, on top of the static edge. */
function Hop({ d, ms }: { d: string; ms: number }) {
  return (
    <g className={S2.flash} style={delay(ms)}>
      <path d={d} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeDasharray="4 4" className={ANIM.flow} />
    </g>
  );
}

/* Day of year and quality of each raw acquisition: g clear, c cloud, s shadow. */
const RAW: [number, 'g' | 'c' | 's'][] = [
  [2, 'g'], [7, 'c'], [15, 'c'], [22, 'g'], [27, 'g'], [37, 'g'], [42, 's'], [52, 'g'], [57, 'g'], [67, 'g'], [77, 'g'], [82, 'g'],
  [92, 'g'], [102, 'g'], [107, 'c'], [117, 'g'], [127, 'g'], [132, 'g'], [142, 'g'], [152, 'g'], [157, 's'], [167, 'g'], [177, 'g'],
  [182, 'c'], [192, 'c'], [202, 'c'], [207, 'c'], [217, 'c'], [222, 's'], [232, 'c'], [242, 'c'], [247, 'c'], [257, 'g'], [267, 'c'],
  [272, 'g'], [282, 'g'], [292, 'g'], [302, 'g'], [307, 'g'], [317, 'g'], [327, 's'], [337, 'g'], [347, 'c'], [352, 'g'], [362, 'g'],
];
const rawValue = (d: number, q: 'g' | 'c' | 's') => (q === 'g' ? ndviAt(d) : q === 'c' ? ndviAt(d) * 0.3 : ndviAt(d) * 0.62);
/* Six by eight blocks dealt into five folds; fold 2 is the test fold. Right side shows the season split and the fold rotation. */
const FOLD_TONE = [ACCENT, GREEN, ROSE, AMBER, TEXT];
const TEST_FOLD = 2;
const FOLDS = [
  [0, 3, 1, 4, 2, 0, 3, 1],
  [2, 1, 4, 0, 3, 2, 1, 4],
  [3, 0, 2, 1, 4, 3, 0, 2],
  [1, 4, 3, 2, 0, 1, 4, 3],
  [4, 2, 0, 3, 1, 4, 2, 0],
  [0, 3, 1, 4, 2, 0, 3, 1],
];
const BLOCK = 40;
const MAP_X = 40;
const MAP_Y = 60;
const PARCEL_SHAPES: [number, number, number, number][] = [[5, 5, 13, 9], [21, 7, 12, 11], [7, 20, 15, 10], [25, 23, 9, 10]];
const CUT_PATH = [
  ...Array.from({ length: 7 }, (_, i) => `M${MAP_X + (i + 1) * BLOCK} ${MAP_Y}V${MAP_Y + BLOCK * 6}`),
  ...Array.from({ length: 5 }, (_, i) => `M${MAP_X} ${MAP_Y + (i + 1) * BLOCK}H${MAP_X + BLOCK * 8}`),
].join('');
const DEAL_AT = DRAW + 200;
const dealAt = (r: number, c: number) => DEAL_AT + (r * 8 + c) * 55;
const MARK_AT = DEAL_AT + 48 * 55 + 260;
const SEASON_AT = MARK_AT-100;

const SpatialBlocks: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[200, 180, 230]}>
    <style>{STYLE}</style>
    <text {...caption} x={40} y={44}>District cut into square blocks, parcels inherit the block&apos;s fold</text>
    <text {...caption} x={600} y={44} textAnchor="end">Blocked folds, held-out season</text>

    <Panel x={MAP_X} y={MAP_Y} w={BLOCK * 8} h={BLOCK * 6} r={6} />
    <path d={CUT_PATH} pathLength={1} strokeDasharray="1" fill="none" stroke={LINE} strokeWidth={1} className={S2.on} />
    {FOLDS.map((row, r) =>
      row.map((f, c) => {
        const x = MAP_X + c * BLOCK;
        const y = MAP_Y + r * BLOCK;
        const tone = FOLD_TONE[f];
        const at = dealAt(r, c);
        return (
          <g key={`${r}-${c}`}>
            <rect x={x} y={y} width={BLOCK} height={BLOCK} fill={tone} fillOpacity={f === TEST_FOLD ? 0.16 : 0.07} stroke={LINE_SOFT} strokeWidth={1} className={S2.on} style={delay(at)} />
            <g className={S2.on} style={delay(at + 220)}>
              {PARCEL_SHAPES.map(([px, py, pw, ph]) => (
                <rect key={px} x={x + px} y={y + py} width={pw} height={ph} rx={1} fill={tone} fillOpacity={f === TEST_FOLD ? 0.6 : 0.35} stroke={INK} strokeWidth={0.75} />
              ))}
            </g>
            {f === TEST_FOLD && (
              <g className={S2.on} style={delay(MARK_AT)}>
                <rect x={x + 1} y={y + 1} width={BLOCK-2} height={BLOCK-2} fill="none" stroke={ROSE} strokeWidth={1.25} className={ANIM.pulse} />
              </g>
            )}
          </g>
        );
      })
    )}
    <rect x={MAP_X} y={MAP_Y} width={BLOCK * 8} height={BLOCK * 6} rx={6} fill="none" stroke={LINE} strokeWidth={1.25} />

    <Panel x={384} y={60} w={216} h={84} />
    <text {...label} x={396} y={80}>Seasons kept apart</text>
    <Tag x={396} y={104} text="train" tone="green" />
    <rect x={460} y={100} width={128} height={8} rx={2} fill={GREEN} fillOpacity={0.5} className={S2.grow} style={delay(SEASON_AT)} />
    <Tag x={396} y={128} text="held out" tone="rose" />
    <rect x={460} y={124} width={128} height={8} rx={2} fill={ROSE} fillOpacity={0.5} className={S2.grow} style={delay(SEASON_AT + 250)} />
    {[460, 492, 524, 556, 588].map((x) => <path key={x} d={`M${x} 110v3M${x} 134v3`} stroke={LINE} strokeWidth={1} />)}

    <Panel x={384} y={160} w={216} h={140} />
    <text {...label} x={396} y={180}>Five folds by block</text>
    <g className={S2.on} style={delay(MARK_AT)}>
      <rect x={390} y={194 + TEST_FOLD * 20-3} width={204} height={20} rx={3} fill={ROSE} fillOpacity={0.1} className={ANIM.pulse} />
    </g>
    {FOLD_TONE.map((_, k) => {
      const y = 194 + k * 20;
      return (
        <g key={k}>
          {FOLD_TONE.map((tone, j) => (
            <rect key={j} x={396 + j * 18} y={y} width={14} height={14} rx={2} fill={j === k ? ROSE : tone} fillOpacity={j === k ? 0.85 : 0.25} />
          ))}
          <text {...caption} x={496} y={y + 10}>{`fold ${k} is test`}</text>
        </g>
      );
    })}

    <Tag x={40} y={330} text="Split by block" />
    <Tag x={144} y={330} text="Buffer at fold edges" tone="amber" />
    <Tag x={284} y={330} text="Held-out season" tone="rose" />
    <Tag x={396} y={330} text="Scores on unseen blocks" tone="green" />
  </CoverFrame>
);

/* Cover: masked parcel NDVI -> per-parcel classifier -> parcels coloured by predicted crop. */
const COVER_PARCELS = [
  '6,6 70,6 66,50 6,44',
  '70,6 150,6 150,44 66,50',
  '6,44 66,50 58,104 6,98',
  '66,50 150,44 150,98 106,106 58,104',
  '6,98 58,104 54,154 6,154',
  '58,104 106,106 110,154 54,154',
  '106,106 150,98 150,154 110,154',
];
const COVER_TONES = [GREEN, ACCENT, GREEN, AMBER, ACCENT, GREEN, AMBER];
const COVER_RAW = RAW.filter(([d]) => d >= 20 && d <= 170);
const SERIES_AT = DRAW + 200;
const MODEL_AT = SERIES_AT + 300;
const MAP_AT = MODEL_AT + 1200;
const PARCEL_AT = MAP_AT + 300;

const Cover: CoverComponent = ({ uid, title, className }) => {
  const base = 232;
  const x0 = 56;
  const w = 184;
  const cx = (d: number) => x0 + ((d-20) / 150) * w;
  const cy = (d: number, q: 'g' | 'c' | 's') => base-rawValue(d, q) * 130;
  const arriveAt = (d: number) => ((d-20) / 150) * DRAW;
  let prevClear: number | undefined;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 170, 220]}>
      <style>{STYLE}</style>
      <text {...caption} x={40} y={44}>Masked NDVI per parcel</text>
      <text {...caption} x={600} y={44} textAnchor="end">Crop per parcel</text>

      <Panel x={40} y={72} w={216} h={176} />
      <path d={`M${x0} ${base}H${x0 + w}`} stroke={LINE_SOFT} strokeWidth={1.25} />
      {COVER_RAW.map(([d, q]) => {
        const px = cx(d);
        const py = cy(d, q);
        const from = q === 'g' ? prevClear : undefined;
        if (q === 'g') prevClear = d;
        return (
          <g key={d} className={S2.on} style={delay(arriveAt(d))}>
            {from !== undefined && <path d={`M${cx(from).toFixed(1)} ${cy(from, 'g').toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`} fill="none" stroke={GREEN} strokeWidth={1.25} strokeLinecap="round" />}
            {q === 'g'
              ? <circle cx={px} cy={py} r={2.2} fill={GREEN} />
              : <circle cx={px} cy={py} r={2.4} fill={NODE_FILL} stroke={q === 'c' ? ROSE : AMBER} strokeWidth={1.25} />}
          </g>
        );
      })}
      <text {...mono} x={x0} y={244}>parcel signal</text>
      <text {...mono} x={x0 + w} y={244} textAnchor="end">cloud-free</text>

      <Edge uid={uid} d="M256 160H284" />
      <Hop d="M256 160H282" ms={SERIES_AT} />
      <Edge uid={uid} d="M404 160H432" />
      <Hop d="M404 160H430" ms={MAP_AT} />

      <Panel x={288} y={104} w={112} h={112} stroke={ACCENT} strokeOpacity={0.5} />
      <g className={S2.on} style={delay(MODEL_AT)}>
        <rect x={288} y={104} width={112} height={112} rx={8} fill={ACCENT} fillOpacity={0.1} className={ANIM.pulse} />
      </g>
      <text {...label} x={344} y={126} textAnchor="middle">Classifier</text>
      {[0.05, 0.1, 0.2, 0.28, 0.2, 0.1].map((a, i) => (
        <g key={i} transform={`translate(${302 + i * 16} 170) rotate(-90)`}>
          <rect x={0} y={0} width={a * 110} height={10} rx={1.5} fill={AMBER} fillOpacity={0.75} className={S2.grow} style={delay(MODEL_AT + 100 + i * 100)} />
        </g>
      ))}
      <text {...caption} x={344} y={186} textAnchor="middle">per parcel</text>
      <text {...caption} x={344} y={204} textAnchor="middle">crop label</text>

      <Panel x={436} y={72} w={164} h={176} />
      <g transform="translate(440 80)" stroke={INK} strokeWidth={1} strokeLinejoin="round">
        {COVER_PARCELS.map((pts, i) => (
          <polygon key={i} points={pts} fill={COVER_TONES[i]} fillOpacity={0.45} className={S2.on} style={delay(PARCEL_AT + i * 100 + 400)} />
        ))}
        {COVER_PARCELS.map((pts, i) => (
          <polygon key={`o${i}`} points={pts} pathLength={1} strokeDasharray="1" fill="none" stroke={COVER_TONES[i]} strokeOpacity={0.9} strokeWidth={1.25} className={S2.on} style={delay(PARCEL_AT + i * 100)} />
        ))}
      </g>

      <Tag x={40} y={288} text="Multispectral" tone="accent" />
      <Tag x={144} y={288} text="Cloud mask" />
      <Tag x={264} y={288} text="Spatial CV by block" tone="amber" />
      <Tag x={400} y={288} text="Per-parcel layer" tone="green" />
      <Tag x={512} y={288} text="PostGIS" tone="green" />
    </CoverFrame>
  );
};

export const COVER: CoverComponent = Cover;
export const FIGURES: Record<string, CoverComponent> = {
  'crop-type-classification/spatial-blocks': SpatialBlocks,
};
