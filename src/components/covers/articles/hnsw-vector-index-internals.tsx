'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL_2, Panel, Ping, ride, ROSE, Sweep, Tag, TEXT, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const PAPER = '#0B1426';

type Pt = [number, number];

/* Timing below is kept in ms and converted with s(): a descent moves over MOVE of its timeline length. */
const MOVE = 0.34;
const s = (ms: number) => ms / 1000;
/* Cumulative arc length fraction at each vertex of a polyline. */
function fracs(pts: Pt[]): number[] {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = cum[cum.length - 1] || 1;
  return cum.map((c) => c / total);
}
const polyline = (pts: Pt[], ox = 0, oy = 0) => `M${pts.map(([x, y]) => `${x - ox} ${y - oy}`).join(' L')}`;

/* The query riding its route once (path in the parent's coordinates), linear so it keeps pace with the trace. */
function Pulse({ path, ms, t, r = 3 }: { path: string; ms: number; t: number; r?: number }) {
  return (
    <g className={CC.move} style={ride(path, s(ms), s(t), 'linear')}>
      <circle r={r + 5} fill={ACCENT} fillOpacity={0.22} />
      <circle r={r} fill={PAPER} />
    </g>
  );
}

/* Layer definitions: node x and a vertical offset from the layer's centre line. */
interface LayerDef { name: string; nodes: Pt[]; edges: [number, number][] }
const LAYERS: LayerDef[] = [
  {
    name: 'layer 0, every vector',
    nodes: [[60, 4], [88, -6], [110, 8], [132, -4], [156, 6], [180, -6], [200, 8], [214, -2], [240, 6], [268, -6], [284, 8], [300, -4], [316, 6], [328, -6], [344, 6], [352, -4], [362, 8], [372, -6], [384, 4]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [1, 3], [4, 6], [8, 10], [12, 14], [13, 15], [14, 16], [15, 17]],
  },
  {
    name: 'layer 1',
    nodes: [[88, 6], [132, -8], [180, 8], [214, -6], [268, 6], [300, -8], [328, 6], [344, -4], [372, 8]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [0, 2], [3, 5], [5, 7]],
  },
  {
    name: 'layer 2, entry layer',
    nodes: [[88, -8], [180, 4], [268, -6], [328, 2]],
    edges: [[0, 1], [1, 2], [2, 3]],
  },
];
/* Greedy route as [layer, node] pairs, top layer first; the beam at layer 0 returns the last three nodes. */
const ROUTE: [number, number][] = [[2, 0], [2, 1], [2, 2], [2, 3], [1, 6], [1, 7], [0, 14], [0, 15]];
const FOUND = [15, 16, 14];
const QX = 356;
const LG_LOOP = 10000;
const LG_START = 600;
const LG_DONE = LG_START + MOVE * LG_LOOP;

function place(li: number, tops: number[], h: number, s: number): Pt[] {
  return LAYERS[li].nodes.map(([x, dy]) => [x, tops[li] + h / 2 + dy * s]);
}
const routeFor = (pts: Pt[][]) => ROUTE.map(([li, ni]) => pts[li][ni]);
const hopAt = (route: Pt[], k: number) => LG_START + MOVE * LG_LOOP * fracs(route)[k];

/* The three layers stacked with the descent path; tops are panel y positions per layer index.
   On the scene timeline (CoverFrame loop): the entry point pings, the query descends greedily and each visited node
   lights as it is reached, then the beam opens at layer 0 and the nearest neighbours are ringed one by one. */
function LayeredGraph({ tops, h, s: sc = 1, showBeam = true }: { tops: number[]; h: number; s?: number; showBeam?: boolean }) {
  const pts = LAYERS.map((_, li) => place(li, tops, h, sc));
  const on = (ms: number) => ({ className: CC.pop, style: cue(s(ms)) });
  const route = routeFor(pts);
  const routeIndex = new Map(ROUTE.map(([li, ni], k) => [`${li}-${ni}`, k]));
  const [bx, by] = pts[0][15];
  return (
    <g>
      {LAYERS.map((layer, li) => (
        <g key={layer.name}>
          <Panel x={40} y={tops[li]} w={352} h={h} />
          <text {...caption} x={52} y={tops[li] + 14}>{layer.name}</text>
          <path d={`M${QX} ${tops[li] + 2}V${tops[li] + h - 2}`} stroke={ROSE} strokeOpacity={0.5} strokeWidth={1} strokeDasharray="2 3" />
          <g stroke={LINE_SOFT} strokeWidth={1}>
            {layer.edges.map(([a, b]) => <path key={`${a}-${b}`} d={`M${pts[li][a][0]} ${pts[li][a][1]}L${pts[li][b][0]} ${pts[li][b][1]}`} />)}
          </g>
          {pts[li].map(([x, y], ni) => {
            const k = routeIndex.get(`${li}-${ni}`);
            const foundAt = li === 0 ? FOUND.indexOf(ni) : -1;
            return (
              <g key={`${x}-${y}`}>
                {foundAt >= 0 && <circle cx={x} cy={y} r={7} fill="none" stroke={GREEN} strokeWidth={1.25} {...on(LG_DONE + 250 + foundAt * 300)} />}
                <circle cx={x} cy={y} r={3.5} fill={NODE_FILL_2} stroke={TEXT_MUTED} strokeWidth={1} />
                {k !== undefined && <circle cx={x} cy={y} r={4} fill={ACCENT} stroke={ACCENT} strokeWidth={1} {...on(hopAt(route, k))} />}
              </g>
            );
          })}
          {li === 2 && (
            <>
              <circle cx={pts[2][0][0]} cy={pts[2][0][1]} r={8} fill="none" stroke={ACCENT} strokeWidth={1.25} />
              <Ping cx={pts[2][0][0]} cy={pts[2][0][1]} r={8} at={s(LG_START) - 0.2} />
            </>
          )}
        </g>
      ))}
      {showBeam && (
        <g>
          <g className={CC.fade} style={cue(s(LG_DONE + 200))}>
            <circle cx={bx + 4} cy={by + 2} r={22} fill={ACCENT} fillOpacity={0.06} stroke={ACCENT} strokeOpacity={0.6} strokeWidth={1} strokeDasharray="3 3" />
          </g>
          <text {...caption} x={330} y={tops[0] + h - 4} textAnchor="end">beam of efSearch</text>
        </g>
      )}
      <path d={polyline(route)} fill="none" stroke={ACCENT} strokeWidth={1.5} strokeOpacity={0.85} pathLength={1} className={CC.draw} style={cue(s(LG_START), MOVE * s(LG_LOOP), 'linear')} />
      <Pulse path={polyline(route)} ms={LG_START} t={MOVE * LG_LOOP} />
      <text {...mono} x={QX} y={tops[2] - 6} textAnchor="middle" fill={ROSE}>q</text>
    </g>
  );
}

/* Cover: the layered graph with the descent, and recall against efSearch on the right.
   9.6 s timeline: the query enters at the top layer and descends greedily (each visited node lights as the search
   reaches it), the beam returns its neighbours at layer 0, then recall against efSearch traces out to its knee. */
const CHART_AT = (LG_DONE + 400) / 1000;
const CHART_T = 1.8;
const Cover: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[220, 160, 220]} loop={9.6}>
    <LayeredGraph tops={[192, 124, 56]} h={56} s={0.6} showBeam={false} />

    <Panel x={424} y={56} w={176} h={192} />
    <path d="M444 216H584M444 216V76" stroke={LINE} strokeWidth={1} />
    <g className={CC.fade} style={cue(CHART_AT)}>
      <path d="M444 212L584 96" stroke={AMBER} strokeOpacity={0.8} strokeWidth={1.25} strokeDasharray="4 3" />
      <text {...caption} x={584} y={74} textAnchor="end" fill={GREEN}>recall@k</text>
      <text {...caption} x={508} y={184} fill={AMBER}>latency</text>
    </g>
    <path d="M444 208C470 110 500 88 584 82" fill="none" stroke={GREEN} strokeWidth={1.5} pathLength={1} className={CC.draw} style={cue(CHART_AT, CHART_T, 'linear')} />
    <g className={CC.move} style={ride('M444 208C470 110 500 88 584 82', CHART_AT, CHART_T, 'linear')}>
      <circle r={7.6} fill={ACCENT} fillOpacity={0.22} />
      <circle r={2.6} fill={PAPER} />
    </g>
    <g className={CC.pop} style={cue(CHART_AT + CHART_T * 0.45)}>
      <circle cx={480} cy={123} r={3} fill={PAPER} />
    </g>
    <text {...caption} x={514} y={234} textAnchor="middle">efSearch</text>

    <Tag x={40} y={280} text="greedy descent" tone="accent" />
    <Tag x={144} y={280} text="M links per node" />
    <Tag x={256} y={280} text="efSearch beam" tone="green" />
    <Tag x={360} y={280} text="tombstones" tone="rose" />
    <Tag x={444} y={280} text="filtered search" tone="amber" />
    <text {...mono} x={40} y={316}>recall rises with efSearch and latency rises with it: measure, then pick the knee</text>
  </CoverFrame>
);

/* Figure 1: descent through three layers on the left, the procedure written out on the right. */
const LD_TOPS = [224, 140, 56];
const LD_ROUTE = routeFor(LAYERS.map((_, li) => place(li, LD_TOPS, 72, 1)));
/* 9.6 s timeline: the entry point pings, the query descends layer by layer (the procedure's step markers light in
   step with it), the beam opens at layer 0 and the three nearest neighbours are ringed, then the frame holds. */
const LD_STEPS: [number, number, number][] = [[92, 26, LG_START], [120, 54, hopAt(LD_ROUTE, 1)], [176, 26, LG_DONE]];
const LayeredDescent: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[220, 180, 220]} loop={9.6}>
    <g>
      <LayeredGraph tops={LD_TOPS} h={72} />

      <Panel x={424} y={56} w={176} h={240} />
      <text {...label} x={440} y={80}>Greedy descent</text>
      {LD_STEPS.map(([y, h, at]) => (
        <rect key={y} x={431} y={y} width={2} height={h} rx={1} fill={ACCENT} className={CC.growY} style={{ ...cue(s(at), 0.5), transformOrigin: '50% 0%' }} />
      ))}
      {[
        'start at the entry point',
        'of the top layer',
        'hop to the neighbour',
        'closest to q; when no',
        'neighbour is closer, drop',
        'one layer at that node',
        'at layer 0 keep a beam',
        'of efSearch candidates',
      ].map((line, i) => (
        <text key={line} {...caption} x={440} y={100 + i * 14}>{line}</text>
      ))}
      <text {...mono} x={440} y={232}>level = floor(-ln u * mL)</text>
      <text {...mono} x={440} y={246}>mL = 1 / ln(M)</text>
      <text {...caption} x={440} y={272}>upper layers hold few nodes,</text>
      <text {...caption} x={440} y={286}>so their links are long</text>

      <Tag x={40} y={324} text="entry point" tone="accent" />
      <Tag x={124} y={324} text="greedy hop" />
      <Tag x={202} y={324} text="beam at layer 0" tone="green" />
      <Tag x={308} y={324} text="query q" tone="rose" />
    </g>
  </CoverFrame>
);

/* Figure 2: the same graph searched with a narrow and a wide beam. Node coordinates are local to a 272x200 panel. */
const EF_NODES: Pt[] = [
  [24, 28], [60, 44], [96, 30], [140, 22], [190, 30], [236, 26], [250, 64], [232, 110], [250, 150], [214, 176],
  [170, 182], [120, 184], [76, 172], [36, 150], [30, 104], [48, 72], [84, 64], [196, 60], [208, 132], [152, 158],
  [96, 150], [70, 110], [188, 120], [128, 92], [146, 108], [122, 112], [172, 74], [98, 132],
];
const EF_Q: Pt = [136, 100];
const EF_PATH = [0, 16, 23];
const EF_ROUTE = EF_PATH.map((i) => EF_NODES[i]);
const EF_FRACS = fracs(EF_ROUTE);
const d2q = (p: Pt) => Math.hypot(p[0] - EF_Q[0], p[1] - EF_Q[1]);
const EF_TOP5 = EF_NODES.map((p, i) => [d2q(p), i] as [number, number]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((v) => v[1]);
const visitedBy = (radius: number) => EF_NODES.map((p, i) => d2q(p) <= radius || EF_PATH.includes(i));
const EF_NARROW = 40;
const EF_WIDE = 90;
const EF_LOOP = 8000;
const EF_START = 500;
const EF_ARRIVE = EF_START + MOVE * EF_LOOP;
const EF_STEP = 70;
const count = (v: boolean[]) => v.filter(Boolean).length;
/* Beam pops candidates closest first: every visited node gets the time it is reached. */
function litTimes(radius: number): { at: number[]; end: number } {
  const visited = visitedBy(radius);
  const order = EF_NODES.map((p, i) => i).filter((i) => visited[i] && !EF_PATH.includes(i)).sort((a, b) => d2q(EF_NODES[a]) - d2q(EF_NODES[b]));
  const at = EF_NODES.map(() => -1);
  EF_PATH.forEach((i, k) => { at[i] = EF_START + MOVE * EF_LOOP * EF_FRACS[k]; });
  order.forEach((i, rank) => { at[i] = EF_ARRIVE + 100 + rank * EF_STEP; });
  return { at, end: EF_ARRIVE + 100 + Math.max(order.length - 1, 0) * EF_STEP };
}

/* Coordinates are local to the translated panel, so the route path and Ping use them directly. Each visited node lights
   (one group with its green ring when it is a true top 5 hit); missed top 5 nodes are ringed rose after the beam ends. */
function Frontier({ x, y, radius }: { x: number; y: number; radius: number }) {
  const { at, end } = litTimes(radius);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Panel x={0} y={0} w={272} h={200} />
      <g className={CC.fade} style={cue(s(EF_ARRIVE + 100))}>
        <circle cx={EF_Q[0]} cy={EF_Q[1]} r={radius} fill={ACCENT} fillOpacity={0.05} stroke={ACCENT} strokeOpacity={0.55} strokeWidth={1} strokeDasharray="3 3" />
      </g>
      <path d={polyline(EF_ROUTE)} fill="none" stroke={ACCENT} strokeWidth={1.25} pathLength={1} className={CC.draw} style={cue(s(EF_START), MOVE * s(EF_LOOP), 'linear')} />
      <Pulse path={polyline(EF_ROUTE)} ms={EF_START} t={MOVE * EF_LOOP} r={2.6} />
      {EF_NODES.map(([px, py], i) => {
        const top = EF_TOP5.includes(i);
        const seen = at[i] >= 0;
        return (
          <g key={`${px}-${py}`}>
            {top && !seen && <circle cx={px} cy={py} r={7} fill="none" stroke={ROSE} strokeWidth={1.25} strokeDasharray="2 2" className={CC.pop} style={cue(s(end + 300))} />}
            <circle cx={px} cy={py} r={3.5} fill={NODE_FILL_2} stroke={TEXT_MUTED} strokeWidth={1} />
            {seen && (
              <g className={CC.pop} style={cue(s(at[i]))}>
                {top && <circle cx={px} cy={py} r={7} fill="none" stroke={GREEN} strokeWidth={1.25} />}
                <circle cx={px} cy={py} r={3.5} fill={ACCENT} stroke={ACCENT} strokeWidth={1} />
              </g>
            )}
          </g>
        );
      })}
      <circle cx={EF_NODES[0][0]} cy={EF_NODES[0][1]} r={7} fill="none" stroke={ACCENT} strokeWidth={1.25} />
      <Ping cx={EF_NODES[0][0]} cy={EF_NODES[0][1]} r={7} at={s(EF_START) - 0.2} />
      <path d={`M${EF_Q[0] - 5} ${EF_Q[1]}h10M${EF_Q[0]} ${EF_Q[1] - 5}v10`} stroke={PAPER} strokeWidth={1.5} />
    </g>
  );
}

function Bars({ x, recallHits, visitedN, maxVisited, ms }: { x: number; recallHits: number; visitedN: number; maxVisited: number; ms: number }) {
  return (
    <g>
      <text {...mono} x={x} y={281} fill={TEXT_MUTED}>recall@5</text>
      <rect x={x + 64} y={273} width={(recallHits / 5) * 120} height={10} rx={2} fill={GREEN} fillOpacity={0.8} className={CC.grow} style={cue(s(ms))} />
      <text {...mono} x={x + 192} y={281}>{recallHits} of 5</text>
      <text {...mono} x={x} y={297} fill={TEXT_MUTED}>visited</text>
      <rect x={x + 64} y={289} width={(visitedN / maxVisited) * 120} height={10} rx={2} fill={AMBER} fillOpacity={0.8} className={CC.grow} style={cue(s(ms + 150))} />
      <text {...mono} x={x + 192} y={297}>{visitedN} nodes</text>
    </g>
  );
}

/* 9.6 s timeline: both panels start from the same entry point and the query walks the same greedy route; the beam
   then opens and pops candidates closest first (two for the narrow frontier, fifteen for the wide one), the missed
   true neighbours are ringed, and recall and visited bars grow once each search ends. */
const EfSearch: CoverComponent = ({ uid, title, className }) => {
  const narrow = visitedBy(EF_NARROW);
  const wide = visitedBy(EF_WIDE);
  const hits = (v: boolean[]) => EF_TOP5.filter((i) => v[i]).length;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 160, 240]} loop={9.6}>
      <g>
        <text {...caption} x={40} y={44}>Small efSearch: a narrow frontier</text>
        <text {...caption} x={600} y={44} textAnchor="end">Large efSearch: a wide frontier</text>
        <Frontier x={40} y={56} radius={EF_NARROW} />
        <Frontier x={328} y={56} radius={EF_WIDE} />
        <Bars x={40} recallHits={hits(narrow)} visitedN={count(narrow)} maxVisited={count(wide)} ms={litTimes(EF_NARROW).end + 300} />
        <Bars x={328} recallHits={hits(wide)} visitedN={count(wide)} maxVisited={count(wide)} ms={litTimes(EF_WIDE).end + 300} />
        <Tag x={40} y={328} text="visited by the beam" tone="accent" />
        <Tag x={172} y={328} text="true top 5" tone="green" />
        <Tag x={254} y={328} text="missed" tone="rose" />
        <Tag x={312} y={328} text="query" />
      </g>
    </CoverFrame>
  );
};

/* Figure 3: post filtering empties the result, pre filtering restricts first and then orders. */
const POST_ROWS = ['#1  tenant A', '#2  tenant A', '#3  tenant A', '#4  tenant A', '#5  tenant A', '#6  tenant A', '#7  tenant A', '#8  tenant A', '#9  tenant A', '#10 tenant A'];
const PRE_IDS = ['B  #1032', 'B  #0417', 'B  #2210', 'B  #0088', 'B  #1975', 'B  #0640', 'B  #3301', 'B  #0152', 'B  #2764', 'B  #0919'];
const PRE_RANKED = ['#1  0.12', '#2  0.15', '#3  0.19', '#4  0.21', '#5  0.24', '#6  0.26', '#7  0.30', '#8  0.31', '#9  0.35', '#10 0.38'];
/* 9.6 s timeline: both sides fetch their ten rows at once; on the left the ten nearest flow into the WHERE, a scan
   finds no tenant B row and the result lands at zero; on the right the bitmap rows flow into the distance order and
   the ranked ten fill in, nearest first. */
const FT_START = 0.3;
const FT_FLOW = FT_START + 1.5;

function Rows({ x, y, w, rows, tone, at, step }: { x: number; y: number; w: number; rows: string[]; tone: string; at: number; step: number }) {
  return (
    <g>
      {rows.map((r, i) => (
        <g key={r} className={CC.grow} style={cue(at + i * step, 0.7)}>
          <rect x={x} y={y + i * 19} width={w} height={16} rx={3} fill={tone} fillOpacity={0.14} stroke={tone} strokeOpacity={0.5} strokeWidth={1} />
          <text {...mono} x={x + 6} y={y + i * 19 + 11.5} fill={tone === TEXT_MUTED ? TEXT : tone}>{r}</text>
        </g>
      ))}
    </g>
  );
}

const FilterTrap: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 170, 240]} loop={9.6}>
    <g>
      <text {...caption} x={40} y={44}>Post filter: nearest ten, then WHERE</text>
      <text {...caption} x={600} y={44} textAnchor="end">Pre filter: WHERE first, then order by distance</text>

      <Panel x={40} y={56} w={272} h={240} />
      <text {...caption} x={56} y={74}>ORDER BY distance LIMIT 10</text>
      <Edge d="M178 181H194" uid={uid} />
      <Rows x={56} y={88} w={116} rows={POST_ROWS} tone={TEXT_MUTED} at={FT_START} step={0.06} />
      <Token d="M178 181 L192 181" at={FT_FLOW} t={0.4} />
      <Token d="M178 181 L192 181" at={FT_FLOW + 0.25} t={0.4} />
      <rect x={200} y={88} width={96} height={187} rx={4} fill={ROSE} fillOpacity={0.04} stroke={ROSE} strokeOpacity={0.6} strokeWidth={1} strokeDasharray="3 3" />
      <Sweep uid={uid} x={200} y={88} w={96} h={187} at={FT_FLOW + 0.5} t={1.1} band={48} vertical />
      <rect x={200} y={88} width={96} height={187} rx={4} fill={ROSE} fillOpacity={0.1} className={CC.fade} style={cue(FT_FLOW + 1.5)} />
      <text {...mono} x={248} y={104} textAnchor="middle" fill={TEXT_MUTED}>tenant = &apos;B&apos;</text>
      <Ping cx={248} cy={181} r={14} at={FT_FLOW + 1.6} tone={ROSE} />
      <g className={CC.pop} style={cue(FT_FLOW + 1.75)}>
        <text {...mono} x={248} y={185} textAnchor="middle" fill={ROSE}>0 rows</text>
      </g>

      <Panel x={328} y={56} w={272} h={240} />
      <text {...caption} x={344} y={74}>bitmap of tenant = &apos;B&apos;, then distance</text>
      <Edge d="M466 181H482" uid={uid} />
      <Rows x={344} y={88} w={116} rows={PRE_IDS} tone={GREEN} at={FT_START + 0.2} step={0.06} />
      <Token d="M466 181 L480 181" at={FT_FLOW + 0.2} t={0.4} />
      <Token d="M466 181 L480 181" at={FT_FLOW + 0.45} t={0.4} />
      <Rows x={488} y={88} w={96} rows={PRE_RANKED} tone={ACCENT} at={FT_FLOW + 0.7} step={0.1} />

      <Tag x={40} y={328} text="post filter empties" tone="rose" />
      <Tag x={168} y={328} text="over-fetch: raise ef_search and LIMIT" />
      <Tag x={400} y={328} text="pre filter when selective" tone="green" />
    </g>
  </CoverFrame>
);

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'hnsw-vector-index-internals/layered-descent': LayeredDescent,
  'hnsw-vector-index-internals/ef-search': EfSearch,
  'hnsw-vector-index-internals/filter-trap': FilterTrap,
};
