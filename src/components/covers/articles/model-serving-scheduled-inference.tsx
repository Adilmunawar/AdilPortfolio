'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE, mono, NODE_FILL, Panel, Ping, ROSE, Tag, TEXT, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const WHITE = '#0B1426';

/* A token riding a connector once; the path is relative to (x, y), the translated parent. Times in seconds. */
function Pulse({ x, y, path, at, t = 0.35, tone = ACCENT }: { x: number; y: number; path: string; at: number; t?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Token d={path} at={at} t={t} tone={tone} />
    </g>
  );
}

/* A stage working for its cue window; with hold it tints in and stays (a delivered result). */
function Active({ x, y, w, h, r = 8, at, t = 1, tone = ACCENT, hold = false }: { x: number; y: number; w: number; h: number; r?: number; at: number; t?: number; tone?: string; hold?: boolean }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={tone} fillOpacity={0.1} stroke={tone} strokeOpacity={0.9} strokeWidth={1.25} className={hold ? CC.fade : CC.flash} style={hold ? cue(at, 0.5) : cue(at, t)} />;
}

/* The status dot goes dark while the stage is busy. */
function Busy({ cx, cy, at, t = 1 }: { cx: number; cy: number; at: number; t?: number }) {
  return <circle cx={cx} cy={cy} r={3} fill={WHITE} className={CC.flash} style={cue(at, t)} />;
}

/* A logit bar drawing in at its cue and holding. */
function Bar({ x, y, w, h = 5, fill, o = 0.7, at }: { x: number; y: number; w: number; h?: number; fill: string; o?: number; at?: number }) {
  return <line x1={x + h / 2} y1={y + h / 2} x2={x + w - h / 2} y2={y + h / 2} stroke={fill} strokeOpacity={o} strokeWidth={h} strokeLinecap="round" pathLength={1} className={at !== undefined ? CC.draw : undefined} style={at !== undefined ? cue(at, 0.5) : undefined} />;
}

function Check({ x, y, tone = GREEN }: { x: number; y: number; tone?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={tone} fillOpacity={0.14} stroke={tone} strokeOpacity={0.6} strokeWidth={1.25} />
      <path d={`M${x - 3} ${y}l2 2.5 4.5-5`} fill="none" stroke={tone} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Cylinder({ cx, top, w = 64, h = 40, tone = ACCENT, strokeOpacity = 0.5, fill = NODE_FILL, fillOpacity = 1 }: { cx: number; top: number; w?: number; h?: number; tone?: string; strokeOpacity?: number; fill?: string; fillOpacity?: number }) {
  const rx = w / 2;
  return (
    <g fill={fill} fillOpacity={fillOpacity} stroke={tone} strokeOpacity={strokeOpacity} strokeWidth={1.25}>
      <path d={`M${cx - rx} ${top}v${h}q${rx} 12 ${w} 0V${top}`} />
      <ellipse cx={cx} cy={top} rx={rx} ry={6} />
    </g>
  );
}

function Tile({ x, y, size = 30, tone = ACCENT }: { x: number; y: number; size?: number; tone?: string }) {
  const c = size / 3;
  const shade = [0.15, 0.5, 0.3, 0.6, 0.25, 0.45, 0.2, 0.55, 0.35];
  return (
    <g>
      {shade.map((o, i) => <rect key={i} x={x + (i % 3) * c} y={y + Math.floor(i / 3) * c} width={c - 1} height={c - 1} fill={tone} fillOpacity={o} />)}
    </g>
  );
}

/* 12.8 s timeline: the production alias loads into the warm session, an on-demand request is validated, inferred and
   answered with its model version, then a scheduled tick discovers new scenes and the same session writes versioned
   rows to PostGIS. */
const Cover: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[328, 168, 220]} loop={12.8}>
    <text {...caption} x={40} y={44}>Deployment layer</text>
    <text {...caption} x={600} y={44} textAnchor="end">Every row carries a model version</text>

    <text {...caption} x={40} y={82}>On demand</text>
    <Panel x={40} y={92} w={96} h={48} stroke={ACCENT} strokeOpacity={0.5} />
    <Focus x={40} y={92} w={96} h={48} at={0.6} t={0.7} />
    <text {...label} x={88} y={112} textAnchor="middle">Request</text>
    <text {...mono} x={88} y={128} textAnchor="middle" fill={TEXT_MUTED}>POST /infer</text>
    <Edge d="M136 116H168" uid={uid} />
    <Token d="M136 116H168" at={1.0} t={0.35} />
    <Panel x={168} y={92} w={96} h={48} />
    <Focus x={168} y={92} w={96} h={48} at={1.3} t={0.7} />
    <text {...label} x={216} y={112} textAnchor="middle">Validate</text>
    <text {...mono} x={216} y={128} textAnchor="middle" fill={TEXT_MUTED}>pydantic</text>
    <Edge d="M264 116C280 116 280 172 296 172" uid={uid} />
    <Token d="M264 116C280 116 280 172 296 172" at={2.0} t={0.45} />

    <text {...caption} x={40} y={194}>Scheduled</text>
    <Panel x={40} y={204} w={96} h={48} stroke={AMBER} strokeOpacity={0.5} />
    <Focus x={40} y={204} w={96} h={48} at={4.9} t={0.7} tone={AMBER} />
    <text {...label} x={88} y={224} textAnchor="middle">Tick</text>
    <text {...mono} x={88} y={240} textAnchor="middle" fill={TEXT_MUTED}>cron, Airflow</text>
    <Edge d="M136 228H168" uid={uid} />
    <Token d="M136 228H168" at={5.3} t={0.35} tone={AMBER} />
    <Panel x={168} y={204} w={96} h={48} />
    <Focus x={168} y={204} w={96} h={48} at={5.6} t={0.7} tone={AMBER} />
    <text {...label} x={216} y={224} textAnchor="middle">Discover</text>
    <text {...mono} x={216} y={240} textAnchor="middle" fill={TEXT_MUTED}>new scenes</text>
    <Edge d="M264 228C280 228 280 172 296 172" uid={uid} />
    <Token d="M264 228C280 228 280 172 296 172" at={6.3} t={0.45} tone={AMBER} />

    <Panel x={296} y={132} w={120} h={80} stroke={ACCENT} strokeOpacity={0.5} />
    <Focus x={296} y={132} w={120} h={80} at={2.4} t={1.1} />
    <Focus x={296} y={132} w={120} h={80} at={6.7} t={1.1} tone={AMBER} />
    <circle cx={404} cy={144} r={3} fill={GREEN} />
    <g className={CC.flash} style={cue(2.4, 1.1)}><circle cx={404} cy={144} r={3} fill={WHITE} /></g>
    <g className={CC.flash} style={cue(6.7, 1.1)}><circle cx={404} cy={144} r={3} fill={WHITE} /></g>
    <text {...label} x={308} y={154}>ONNX Runtime</text>
    <text {...mono} x={308} y={172} fill={TEXT_MUTED}>warm session</text>
    <text {...mono} x={308} y={186} fill={TEXT_MUTED}>2 slots, 4 threads</text>
    <text {...caption} x={308} y={202}>one per process</text>
    <Edge d="M356 236V212" uid={uid} dashed />
    <Token d="M356 236V212" at={0.25} t={0.4} tone={GREEN} />
    <Panel x={296} y={236} w={120} h={40} />
    <Focus x={296} y={236} w={120} h={40} at={0} t={0.7} tone={GREEN} />
    <text {...caption} x={308} y={252} fill={TEXT}>MLflow alias</text>
    <text {...mono} x={308} y={268} fill={GREEN}>production: v7</text>

    <Edge d="M416 172C432 172 432 116 456 116" uid={uid} />
    <Token d="M416 172C432 172 432 116 456 116" at={3.55} t={0.45} tone={GREEN} />
    <Panel x={456} y={92} w={104} h={48} />
    <rect x={456} y={92} width={104} height={48} rx={8} fill={GREEN} fillOpacity={0.1} stroke={GREEN} strokeOpacity={0.9} strokeWidth={1.25} className={CC.fade} style={cue(3.95, 0.5)} />
    <text {...label} x={508} y={112} textAnchor="middle">Response</text>
    <text {...mono} x={508} y={128} textAnchor="middle" fill={TEXT_MUTED}>200, version</text>

    <Edge d="M416 172C432 172 432 228 456 228" uid={uid} />
    <Token d="M416 172C432 172 432 228 456 228" at={7.85} t={0.45} tone={GREEN} />
    <Cylinder cx={508} top={210} w={104} h={36} />
    <text {...label} x={508} y={232} textAnchor="middle">PostGIS</text>
    <text {...caption} x={508} y={266} textAnchor="middle">versioned rows, run log</text>
    <g className={CC.fade} style={cue(8.25, 0.5)}>
      <Cylinder cx={508} top={210} w={104} h={36} tone={GREEN} strokeOpacity={0.9} fill={GREEN} fillOpacity={0.08} />
    </g>
    <Ping cx={508} cy={228} r={14} at={8.25} tone={GREEN} />

    <Tag x={40} y={310} text="ONNX parity gate" tone="accent" />
    <Tag x={150} y={310} text="Bounded concurrency" />
    <Tag x={278} y={310} text="Idempotent runs" tone="green" />
    <Tag x={386} y={310} text="Drift flagged" tone="amber" />
  </CoverFrame>
);

/* 12.8 s timeline: the held-out tiles feed PyTorch (reference logits draw) and the export; the first ONNX run gives
   wrong logits, the parity gate checks them and routes to Fix export; the export runs again, the ONNX logits now match,
   the gate passes and the model is registered. */
const ExportParity: CoverComponent = ({ uid, title, className }) => {
  const widths = [64, 40, 52];
  const wrong = [64, 55, 36];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={12.8}>
      <text {...caption} x={32} y={44}>Same inputs, two runtimes</text>
      <text {...caption} x={608} y={44} textAnchor="end">Gate before registration</text>

      <Panel x={32} y={148} w={96} h={64} />
      <Tile x={44} y={160} size={30} />
      <text {...caption} x={82} y={174}>held-out</text>
      <text {...caption} x={82} y={186}>tiles</text>
      <Active x={32} y={148} w={96} h={64} at={0} t={0.8} />
      <Edge d="M128 180C152 180 152 108 168 108" uid={uid} />
      <Edge d="M128 180C152 180 152 252 168 252" uid={uid} />
      <Pulse x={128} y={180} path="M0 0 C24 0 24 -72 40 -72" at={0.3} t={0.5} />
      <Pulse x={128} y={180} path="M0 0 C24 0 24 72 40 72" at={1.3} t={0.5} tone={AMBER} />
      <Pulse x={128} y={180} path="M0 0 C24 0 24 72 40 72" at={6.0} t={0.5} tone={AMBER} />

      <Panel x={168} y={80} w={128} h={56} />
      <text {...label} x={180} y={100}>PyTorch</text>
      <text {...mono} x={180} y={116} fill={TEXT_MUTED}>model.eval()</text>
      <text {...caption} x={180} y={129}>reference logits</text>
      {widths.map((w, i) => <Bar key={i} x={252} y={94 + i * 12} w={w * 0.6} fill={ACCENT} at={0.75 + i * 0.12} />)}
      <Active x={168} y={80} w={128} h={56} at={0.7} />

      <Edge d="M232 136V224" uid={uid} dashed />
      <Pulse x={232} y={136} path="M0 0 L0 88" at={0.9} t={0.6} />
      <Pulse x={232} y={136} path="M0 0 L0 88" at={5.5} t={0.6} />
      <text {...mono} x={240} y={172} fill={ACCENT}>export, opset 17</text>
      <text {...caption} x={240} y={186}>dynamic axes</text>
      <text {...mono} x={240} y={172} fill={WHITE} className={CC.flash} style={cue(0.9, 0.8)}>export, opset 17</text>
      <text {...mono} x={240} y={172} fill={WHITE} className={CC.flash} style={cue(5.5, 0.8)}>export, opset 17</text>

      <Panel x={168} y={224} w={128} h={56} />
      <text {...label} x={180} y={244}>ONNX Runtime</text>
      <text {...mono} x={180} y={260} fill={TEXT_MUTED}>CPU provider</text>
      <text {...caption} x={180} y={273}>exported logits</text>
      <g className={CC.flash} style={cue(1.8, 3.8)}>
        {wrong.map((w, i) => <Bar key={i} x={252} y={238 + i * 12} w={w * 0.6} fill={ROSE} />)}
      </g>
      {widths.map((w, i) => <Bar key={i} x={252} y={238 + i * 12} w={w * 0.6} fill={AMBER} at={6.5 + i * 0.12} />)}
      <Active x={168} y={224} w={128} h={56} at={1.6} tone={AMBER} />
      <Active x={168} y={224} w={128} h={56} at={6.3} tone={AMBER} />

      <Edge d="M296 108C320 108 320 160 336 160" uid={uid} />
      <Edge d="M296 252C320 252 320 200 336 200" uid={uid} />
      <Pulse x={296} y={108} path="M0 0 C24 0 24 52 40 52" at={2.4} t={0.5} />
      <Pulse x={296} y={252} path="M0 0 C24 0 24 -52 40 -52" at={2.4} t={0.5} tone={AMBER} />
      <Pulse x={296} y={108} path="M0 0 C24 0 24 52 40 52" at={7.3} t={0.5} />
      <Pulse x={296} y={252} path="M0 0 C24 0 24 -52 40 -52" at={7.3} t={0.5} tone={AMBER} />

      <Panel x={336} y={132} w={144} h={96} stroke={ACCENT} strokeOpacity={0.5} />
      <circle cx={468} cy={144} r={3} fill={GREEN} />
      <text {...label} x={348} y={154}>Parity gate</text>
      <text {...mono} x={348} y={174} fill={TEXT_MUTED}>allclose 1e-4, 1e-3</text>
      <text {...mono} x={348} y={190} fill={TEXT_MUTED}>argmax agree 0.999</text>
      <text {...mono} x={348} y={206} fill={TEXT_MUTED}>max_abs logged</text>
      <text {...caption} x={348} y={220}>per model, per export</text>
      <Active x={336} y={132} w={144} h={96} at={2.9} t={1.2} />
      <Active x={336} y={132} w={144} h={96} at={7.8} />
      <Busy cx={468} cy={144} at={2.9} t={1.2} />
      <Busy cx={468} cy={144} at={7.8} />

      <Edge d="M480 160C500 160 500 116 520 116" uid={uid} />
      <Edge d="M480 200C500 200 500 244 520 244" uid={uid} dashed />
      <Pulse x={480} y={200} path="M0 0 C20 0 20 44 40 44" at={4.1} t={0.5} tone={ROSE} />
      <Pulse x={480} y={160} path="M0 0 C20 0 20 -44 40 -44" at={8.8} t={0.5} tone={GREEN} />

      <Panel x={520} y={88} w={88} h={56} stroke={GREEN} strokeOpacity={0.5} />
      <g className={CC.pop} style={cue(9.3)}>
        <Check x={534} y={104} />
      </g>
      <text {...label} x={546} y={108}>Register</text>
      <text {...caption} x={532} y={126}>MLflow run with</text>
      <text {...caption} x={532} y={138}>parity metrics</text>
      <Active x={520} y={88} w={88} h={56} at={9.3} tone={GREEN} />

      <Panel x={520} y={216} w={88} h={68} stroke={ROSE} strokeOpacity={0.4} />
      <text {...label} x={532} y={234} fill={ROSE}>Fix export</text>
      <text {...caption} x={532} y={250}>align_corners</text>
      <text {...caption} x={532} y={262}>batch norm mode</text>
      <text {...caption} x={532} y={274}>baked shapes</text>
      <Active x={520} y={216} w={88} h={68} at={4.6} tone={ROSE} />

      <Tag x={32} y={320} text="Dynamic batch, height, width" tone="accent" />
      <Tag x={214} y={320} text="Logits under tolerance" />
      <Tag x={364} y={320} text="Argmax maps must agree" tone="green" />
    </CoverFrame>
  );
};

/* 10.4 s timeline: request 1 is validated, takes the free slot (both slots now busy) and runs on the warm session, and
   its 200 comes back with the version header; request 2 arrives while both slots are taken and is rejected with 503;
   request 3 fails validation and gets a 422 naming the field. */
const RequestPath: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={10.4}>
    <text {...caption} x={32} y={44}>Request path</text>
    <text {...caption} x={608} y={44} textAnchor="end">Health reports the loaded version</text>

    <Panel x={32} y={132} w={80} h={64} stroke={ACCENT} strokeOpacity={0.5} />
    <text {...label} x={72} y={154} textAnchor="middle">Request</text>
    <text {...mono} x={72} y={170} textAnchor="middle" fill={TEXT_MUTED}>/infer/tile</text>
    <text {...caption} x={72} y={186} textAnchor="middle">bbox, crs, size</text>
    <Active x={32} y={132} w={80} h={64} at={0} t={0.8} />
    <Active x={32} y={132} w={80} h={64} at={2.0} t={0.8} />
    <Active x={32} y={132} w={80} h={64} at={5.4} t={0.8} />
    <Edge d="M112 164H136" uid={uid} />
    <Pulse x={112} y={164} path="M0 0 L24 0" at={0.4} t={0.3} />
    <Pulse x={112} y={164} path="M0 0 L24 0" at={2.4} t={0.3} />
    <Pulse x={112} y={164} path="M0 0 L24 0" at={5.8} t={0.3} />

    <Panel x={136} y={132} w={88} h={64} />
    <text {...label} x={180} y={154} textAnchor="middle">Validate</text>
    <text {...mono} x={180} y={170} textAnchor="middle" fill={TEXT_MUTED}>pydantic</text>
    <text {...caption} x={180} y={186} textAnchor="middle">CRS, area cap</text>
    <Active x={136} y={132} w={88} h={64} at={0.5} t={0.9} />
    <Active x={136} y={132} w={88} h={64} at={2.5} t={0.6} />
    <Active x={136} y={132} w={88} h={64} at={5.9} t={0.8} />
    <Edge d="M224 164H248" uid={uid} />
    <Pulse x={224} y={164} path="M0 0 L24 0" at={1.3} t={0.3} />
    <Pulse x={224} y={164} path="M0 0 L24 0" at={3.0} t={0.3} />
    <Edge d="M180 196V240" uid={uid} dashed />
    <Pulse x={180} y={196} path="M0 0 L0 44" at={6.6} t={0.35} tone={ROSE} />
    <Panel x={136} y={240} w={88} h={36} stroke={ROSE} strokeOpacity={0.4} />
    <text {...mono} x={180} y={255} textAnchor="middle" fill={ROSE}>422</text>
    <text {...caption} x={180} y={268} textAnchor="middle">which field</text>
    <Active x={136} y={240} w={88} h={36} at={6.8} tone={ROSE} />

    <Panel x={248} y={116} w={104} h={96} />
    <text {...label} x={300} y={136} textAnchor="middle">Slots</text>
    <text {...mono} x={300} y={150} textAnchor="middle" fill={TEXT_MUTED}>Semaphore(2)</text>
    <rect x={262} y={160} width={34} height={22} rx={4} fill={ACCENT} fillOpacity={0.3} stroke={ACCENT} strokeOpacity={0.6} />
    <rect x={304} y={160} width={34} height={22} rx={4} fill="none" stroke={LINE} strokeDasharray="3 3" />
    <text {...caption} x={279} y={175} textAnchor="middle" fill={WHITE}>busy</text>
    <text {...caption} x={321} y={175} textAnchor="middle">free</text>
    <g className={CC.flash} style={cue(1.5, 2.3)}>
      <rect x={303} y={159} width={36} height={24} rx={5} fill={NODE_FILL} />
      <rect x={304} y={160} width={34} height={22} rx={4} fill={ACCENT} fillOpacity={0.3} stroke={ACCENT} strokeOpacity={0.6} />
      <text {...caption} x={321} y={175} textAnchor="middle" fill={WHITE}>busy</text>
    </g>
    <text {...caption} x={300} y={200} textAnchor="middle">take one or reject</text>
    <Active x={248} y={116} w={104} h={96} at={1.4} t={0.7} />
    <Active x={248} y={116} w={104} h={96} at={3.1} t={0.7} />
    <Edge d="M352 164H376" uid={uid} />
    <Pulse x={352} y={164} path="M0 0 L24 0" at={1.9} t={0.3} />
    <Edge d="M300 212V240" uid={uid} dashed />
    <Pulse x={300} y={212} path="M0 0 L0 28" at={3.4} t={0.3} tone={ROSE} />
    <Panel x={248} y={240} w={104} h={36} stroke={ROSE} strokeOpacity={0.4} />
    <text {...mono} x={300} y={255} textAnchor="middle" fill={ROSE}>503</text>
    <text {...caption} x={300} y={268} textAnchor="middle">retry later</text>
    <Active x={248} y={240} w={104} h={36} at={3.6} tone={ROSE} />

    <Panel x={376} y={116} w={104} h={96} stroke={ACCENT} strokeOpacity={0.5} />
    <circle cx={468} cy={128} r={3} fill={GREEN} />
    <text {...label} x={388} y={138}>ONNX session</text>
    <text {...mono} x={388} y={156} fill={TEXT_MUTED}>warm at start</text>
    <text {...mono} x={388} y={170} fill={TEXT_MUTED}>intra-op 4</text>
    <text {...mono} x={388} y={184} fill={TEXT_MUTED}>IO binding</text>
    <text {...caption} x={388} y={202}>worker thread</text>
    <g transform="translate(462 182)">
      <g className={CC.flash} style={cue(2.1, 1.5)}>
        <circle r={7} fill="none" stroke={ACCENT} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="11 33" />
      </g>
    </g>
    <Active x={376} y={116} w={104} h={96} at={2.1} t={1.5} />
    <Busy cx={468} cy={128} at={2.1} t={1.5} />
    <Edge d="M480 164H504" uid={uid} />
    <Pulse x={480} y={164} path="M0 0 L24 0" at={3.6} t={0.3} tone={GREEN} />

    <Panel x={504} y={132} w={104} h={64} stroke={GREEN} strokeOpacity={0.5} />
    <text {...label} x={556} y={154} textAnchor="middle">Response</text>
    <text {...mono} x={556} y={170} textAnchor="middle" fill={TEXT_MUTED}>200, logits</text>
    <text {...caption} x={556} y={186} textAnchor="middle">version header</text>
    <Active x={504} y={132} w={104} h={64} at={3.9} tone={GREEN} hold />

    <Tag x={32} y={316} text="Reject, do not queue" tone="rose" />
    <Tag x={162} y={316} text="One session per process" tone="accent" />
    <Tag x={314} y={316} text="Event loop never blocks" />
  </CoverFrame>
);

/* 11.2 s timeline: the tick fires and discovery finds new scenes; the registry hands the production version to the
   claim, a duplicate key is skipped, the claimed run executes v7 (one retry with backoff) and writes versioned rows to
   PostGIS, then the next tick comes round to reclaim stale pending rows. */
const JobLoop: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={11.2}>
    <text {...caption} x={32} y={44}>Each tick</text>
    <text {...caption} x={608} y={44} textAnchor="end">Promotion moves the alias</text>

    <Panel x={32} y={84} w={88} h={48} stroke={AMBER} strokeOpacity={0.5} />
    <text {...label} x={76} y={104} textAnchor="middle">Tick</text>
    <text {...mono} x={76} y={120} textAnchor="middle" fill={TEXT_MUTED}>cron, DAG</text>
    <Active x={32} y={84} w={88} h={48} at={0} t={0.8} tone={AMBER} />
    <Edge d="M120 108H152" uid={uid} />
    <Pulse x={120} y={108} path="M0 0 L32 0" at={0.3} tone={AMBER} />

    <Panel x={152} y={84} w={104} h={48} />
    <text {...label} x={204} y={104} textAnchor="middle">Discover</text>
    <text {...caption} x={204} y={120} textAnchor="middle">new scenes over AOIs</text>
    <Active x={152} y={84} w={104} h={48} at={0.6} t={0.9} tone={AMBER} />
    <Edge d="M256 108H288" uid={uid} />
    <Pulse x={256} y={108} path="M0 0 L32 0" at={1.4} tone={AMBER} />

    <Panel x={288} y={72} w={120} h={72} stroke={ACCENT} strokeOpacity={0.5} />
    <text {...label} x={300} y={92}>Claim by key</text>
    <text {...mono} x={300} y={108} fill={TEXT_MUTED}>sha256(model, v,</text>
    <text {...mono} x={300} y={120} fill={TEXT_MUTED}>scene, aoi, params)</text>
    <text {...caption} x={300} y={136}>on conflict do nothing</text>
    <Active x={288} y={72} w={120} h={72} at={1.7} />
    <Edge d="M348 72V58" uid={uid} dashed />
    <Pulse x={348} y={72} path="M0 0 L0 -14" at={2.1} t={0.3} tone={TEXT_MUTED} />
    <text {...caption} x={348} y={52} textAnchor="middle" fill={TEXT_MUTED}>conflict: already done, skip</text>
    <text {...caption} x={348} y={52} textAnchor="middle" fill={AMBER} className={CC.flash} style={cue(2.35, 1)}>conflict: already done, skip</text>
    <Edge d="M408 108H440" uid={uid} />
    <Pulse x={408} y={108} path="M0 0 L32 0" at={2.8} />

    <Panel x={440} y={84} w={88} h={48} />
    <text {...label} x={484} y={104} textAnchor="middle">Run model</text>
    <text {...mono} x={484} y={120} textAnchor="middle" fill={GREEN}>v7 via alias</text>
    <Active x={440} y={84} w={88} h={48} at={3.1} />
    <Active x={440} y={84} w={88} h={48} at={4.6} t={0.9} />
    <Edge d="M528 96C556 88 556 128 528 120" uid={uid} dashed />
    <Pulse x={528} y={96} path="M0 0 C28 -8 28 32 0 24" at={3.9} t={0.6} tone={AMBER} />
    <text {...caption} x={562} y={111} fill={AMBER}>retry x4</text>
    <text {...caption} x={562} y={123} fill={AMBER}>backoff x2</text>
    <g className={CC.flash} style={cue(4.2, 0.9)}>
      <text {...caption} x={562} y={111} fill={WHITE}>retry x4</text>
      <text {...caption} x={562} y={123} fill={WHITE}>backoff x2</text>
    </g>
    <Edge d="M484 132V196" uid={uid} />
    <Pulse x={484} y={132} path="M0 0 L0 64" at={5.5} t={0.5} tone={GREEN} />

    <Cylinder cx={484} top={200} w={88} h={32} />
    <text {...label} x={484} y={221} textAnchor="middle">PostGIS</text>
    <g className={CC.fade} style={cue(6.0, 0.5)}>
      <Cylinder cx={484} top={200} w={88} h={32} tone={GREEN} strokeOpacity={0.9} fill={GREEN} fillOpacity={0.08} />
    </g>
    <Ping cx={484} cy={216} r={14} at={6.0} tone={GREEN} />
    <text {...caption} x={484} y={262} textAnchor="middle">version on every row</text>
    <text {...caption} x={484} y={274} textAnchor="middle">run row: status, attempts</text>
    <text {...caption} x={484} y={262} textAnchor="middle" fill={GREEN} className={CC.fade} style={cue(6.2, 0.5)}>version on every row</text>

    <Edge d="M528 216H560V290H76V132" uid={uid} />
    <path d="M528 216H560V290H76V132" fill="none" stroke={AMBER} strokeOpacity={0.8} strokeWidth={1.5} pathLength={1} className={CC.draw} style={cue(6.8, 1.4)} />
    <Ping cx={76} cy={132} r={10} at={8.2} tone={AMBER} />
    <text {...caption} x={318} y={303} textAnchor="middle">next tick, pending rows older than a run are reclaimed</text>
    <text {...caption} x={318} y={303} textAnchor="middle" fill={AMBER} className={CC.fade} style={cue(7.7, 0.5)}>next tick, pending rows older than a run are reclaimed</text>

    <Panel x={176} y={184} w={136} h={80} />
    <text {...label} x={188} y={202}>MLflow registry</text>
    <text {...mono} x={188} y={224} fill={GREEN}>production  v7</text>
    <text {...mono} x={188} y={240} fill={AMBER}>candidate   v8</text>
    <text {...caption} x={188} y={256}>shadow run, then move alias</text>
    <Active x={176} y={184} w={136} h={80} at={0.9} t={0.9} tone={GREEN} />
    <Edge d="M244 184C244 164 348 164 348 144" uid={uid} dashed />
    <Pulse x={244} y={184} path="M0 0 C0 -20 104 -20 104 -40" at={1.1} t={0.6} tone={GREEN} />

    <Tag x={32} y={330} text="Idempotency key" tone="accent" />
    <Tag x={146} y={330} text="Pending rows reclaimed" />
    <Tag x={293} y={330} text="Rollback: alias back" tone="rose" />
  </CoverFrame>
);

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'model-serving-scheduled-inference/export-parity': ExportParity,
  'model-serving-scheduled-inference/request-path': RequestPath,
  'model-serving-scheduled-inference/job-loop': JobLoop,
};
