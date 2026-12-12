'use client';
import type { CSSProperties } from 'react';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL, Panel, Ping, ROSE, Tag, TEXT, Token, type CoverComponent } from '../shared';

const INK = '#FFFFFF';
const ndviAt = (d: number) => 0.12 + 0.6 * Math.exp(-(((d-70) / 32) ** 2)) + 0.55 * Math.exp(-(((d-255) / 38) ** 2));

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
/* Cut lines, one path each so every line draws along its own length: seven verticals, then five horizontals. */
const CUT_LINES = [
  ...Array.from({ length: 7 }, (_, i) => `M${MAP_X + (i + 1) * BLOCK} ${MAP_Y}V${MAP_Y + BLOCK * 6}`),
  ...Array.from({ length: 5 }, (_, i) => `M${MAP_X} ${MAP_Y + (i + 1) * BLOCK}H${MAP_X + BLOCK * 8}`),
];
/* SpatialBlocks timeline (9.6 s loop): the district is cut into blocks, the blocks are dealt into folds row by row
   (block fill, then its parcels inherit the fold), the train and held-out seasons fill, and the test fold is marked
   on the map and in the fold table. */
const CUT_AT = 0.1;
const DEAL_AT = 1.6;
const rowAt = (r: number) => DEAL_AT + r * 0.18;
const SEASON_AT = 3.3;
const MARK_AT = 4.1;

const SpatialBlocks: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[200, 180, 230]} loop={9.6}>
    <text {...caption} x={40} y={44}>District cut into square blocks, parcels inherit the block&apos;s fold</text>
    <text {...caption} x={600} y={44} textAnchor="end">Blocked folds, held-out season</text>

    <Panel x={MAP_X} y={MAP_Y} w={BLOCK * 8} h={BLOCK * 6} r={6} />
    {CUT_LINES.map((d, i) => (
      <path key={d} d={d} pathLength={1} fill="none" stroke={LINE} strokeWidth={1} className={CC.draw} style={cue(CUT_AT + i * 0.07, 0.6)} />
    ))}
    {FOLDS.map((row, r) => (
      <g key={`b${r}`} className={CC.fade} style={cue(rowAt(r), 0.5)}>
        {row.map((f, c) => (
          <rect key={c} x={MAP_X + c * BLOCK} y={MAP_Y + r * BLOCK} width={BLOCK} height={BLOCK} fill={FOLD_TONE[f]} fillOpacity={f === TEST_FOLD ? 0.16 : 0.07} stroke={LINE_SOFT} strokeWidth={1} />
        ))}
      </g>
    ))}
    {FOLDS.map((row, r) => (
      <g key={`p${r}`} className={CC.rise} style={cue(rowAt(r) + 0.2, 0.6)}>
        {row.map((f, c) => {
          const x = MAP_X + c * BLOCK;
          const y = MAP_Y + r * BLOCK;
          const tone = FOLD_TONE[f];
          return PARCEL_SHAPES.map(([px, py, pw, ph]) => (
            <rect key={`${c}-${px}`} x={x + px} y={y + py} width={pw} height={ph} rx={1} fill={tone} fillOpacity={f === TEST_FOLD ? 0.6 : 0.35} stroke={INK} strokeWidth={0.75} />
          ));
        })}
      </g>
    ))}
    <g className={CC.fade} style={cue(MARK_AT)}>
      {FOLDS.map((row, r) =>
        row.map((f, c) => (f === TEST_FOLD ? (
          <rect key={`${r}-${c}`} x={MAP_X + c * BLOCK + 1} y={MAP_Y + r * BLOCK + 1} width={BLOCK-2} height={BLOCK-2} fill="none" stroke={ROSE} strokeWidth={1.25} />
        ) : null))
      )}
    </g>
    <rect x={MAP_X} y={MAP_Y} width={BLOCK * 8} height={BLOCK * 6} rx={6} fill="none" stroke={LINE} strokeWidth={1.25} />

    <Panel x={384} y={60} w={216} h={84} />
    <text {...label} x={396} y={80}>Seasons kept apart</text>
    <Tag x={396} y={104} text="train" tone="green" />
    <rect x={460} y={100} width={128} height={8} rx={2} fill={GREEN} fillOpacity={0.5} className={CC.grow} style={cue(SEASON_AT)} />
    <Tag x={396} y={128} text="held out" tone="rose" />
    <rect x={460} y={124} width={128} height={8} rx={2} fill={ROSE} fillOpacity={0.5} className={CC.grow} style={cue(SEASON_AT + 0.25)} />
    {[460, 492, 524, 556, 588].map((x) => <path key={x} d={`M${x} 110v3M${x} 134v3`} stroke={LINE} strokeWidth={1} />)}

    <Panel x={384} y={160} w={216} h={140} />
    <text {...label} x={396} y={180}>Five folds by block</text>
    <rect x={390} y={194 + TEST_FOLD * 20-3} width={204} height={20} rx={3} fill={ROSE} fillOpacity={0.1} className={CC.fade} style={cue(MARK_AT)} />
    <Ping cx={396 + TEST_FOLD * 18 + 7} cy={194 + TEST_FOLD * 20 + 7} r={7} at={MARK_AT} tone={ROSE} />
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

const Cover: CoverComponent = ({ uid, title, className }) => {
  const base = 232;
  const x0 = 56;
  const w = 184;
  const cx = (d: number) => x0 + ((d-20) / 150) * w;
  const cy = (d: number, q: 'g' | 'c' | 's') => base-rawValue(d, q) * 130;
  let prevClear: number | undefined;
  /* 9.6 s timeline: acquisitions arrive in date order behind a playhead (clouded and shadowed ones stay off the
     clear series), the parcel series enters the classifier, class scores build, and the parcels take their crop. */
  const SERIES_T = 2.4;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 170, 220]} loop={9.6}>
      <text {...caption} x={40} y={44}>Masked NDVI per parcel</text>
      <text {...caption} x={600} y={44} textAnchor="end">Crop per parcel</text>

      <Panel x={40} y={72} w={216} h={176} />
      <path d={`M${x0} ${base}H${x0 + w}`} stroke={LINE_SOFT} strokeWidth={1.25} />
      <g className={CC.fade} style={cue(0, 0.05)}>
        {COVER_RAW.map(([d, q]) => {
          const px = cx(d);
          const py = cy(d, q);
          const from = q === 'g' ? prevClear : undefined;
          if (q === 'g') prevClear = d;
          return (
            <g key={d}>
              {from !== undefined && <path d={`M${cx(from).toFixed(1)} ${cy(from, 'g').toFixed(1)}L${px.toFixed(1)} ${py.toFixed(1)}`} fill="none" stroke={GREEN} strokeWidth={1.25} strokeLinecap="round" />}
              {q === 'g'
                ? <circle cx={px} cy={py} r={2.2} fill={GREEN} />
                : <circle cx={px} cy={py} r={2.4} fill={NODE_FILL} stroke={q === 'c' ? ROSE : AMBER} strokeWidth={1.25} />}
            </g>
          );
        })}
      </g>
      <svg x={x0 - 4} y={76} width={w + 8} height={154} overflow="hidden" aria-hidden="true">
        <g className={CC.slide} style={{ ...cue(0.2, SERIES_T, 'linear'), '--cc-sx': `${w + 8}px` } as CSSProperties}>
          <rect x={0} y={0} width={w + 8} height={154} fill={NODE_FILL} />
          <path d="M0.75 0V154" stroke={ACCENT} strokeOpacity={0.6} strokeWidth={1.5} />
        </g>
      </svg>
      <text {...mono} x={x0} y={244}>parcel signal</text>
      <text {...mono} x={x0 + w} y={244} textAnchor="end">cloud-free</text>

      <Edge uid={uid} d="M256 160H284" />
      <Token d="M256 160H284" at={2.7} t={0.35} tone={GREEN} />
      <Edge uid={uid} d="M404 160H432" />
      <Token d="M404 160H432" at={4.5} t={0.35} />

      <Panel x={288} y={104} w={112} h={112} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={288} y={104} w={112} h={112} at={3.0} t={1.5} />
      <text {...label} x={344} y={126} textAnchor="middle">Classifier</text>
      {[0.05, 0.1, 0.2, 0.28, 0.2, 0.1].map((a, i) => (
        <g key={i} transform={`translate(${302 + i * 16} 170) rotate(-90)`}>
          <rect x={0} y={0} width={a * 110} height={10} rx={1.5} fill={AMBER} fillOpacity={0.75} className={CC.grow} style={cue(3.25 + i * 0.1, 0.7)} />
        </g>
      ))}
      <text {...caption} x={344} y={186} textAnchor="middle">per parcel</text>
      <text {...caption} x={344} y={204} textAnchor="middle">crop label</text>

      <Panel x={436} y={72} w={164} h={176} />
      <g transform="translate(440 80)" stroke={INK} strokeWidth={1} strokeLinejoin="round">
        {COVER_PARCELS.map((pts, i) => (
          <polygon key={`g${i}`} points={pts} fill="none" stroke={LINE_SOFT} />
        ))}
        {COVER_PARCELS.map((pts, i) => (
          <polygon key={i} points={pts} fill={COVER_TONES[i]} fillOpacity={0.45} className={CC.fade} style={cue(5.15 + i * 0.1, 0.5)} />
        ))}
        {COVER_PARCELS.map((pts, i) => (
          <polygon key={`o${i}`} points={pts} pathLength={1} fill="none" stroke={COVER_TONES[i]} strokeOpacity={0.9} strokeWidth={1.25} className={CC.draw} style={cue(4.85 + i * 0.1, 0.5)} />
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
