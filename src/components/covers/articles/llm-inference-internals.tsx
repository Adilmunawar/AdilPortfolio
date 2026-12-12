'use client';
import type { CSSProperties } from 'react';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, GREEN, LINE, LINE_SOFT, mono, NODE_FILL, NODE_FILL_2, Panel, Ping, ride, ROSE, Sweep, Tag, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const PAPER = '#0B1426';

const PROMPT = ['The', 'KV', 'cac', 'he', 'is', 'read', 'each', 'step'];

/* A row of token boxes; with from set (seconds), boxes rise in left to right from that cue. */
function TokenRow({ x, y, w, h, gap, tokens, tone = 'muted', from, stagger = 0 }: {
  x: number; y: number; w: number; h: number; gap: number; tokens: string[]; tone?: 'muted' | 'accent'; from?: number; stagger?: number;
}) {
  const accent = tone === 'accent';
  const gated = from !== undefined;
  return (
    <g>
      {tokens.map((t, i) => {
        const bx = x + i * (w + gap);
        return (
          <g key={`${t}-${i}`} className={gated ? CC.rise : undefined} style={gated ? cue(from + i * stagger) : undefined}>
            <rect x={bx} y={y} width={w} height={h} rx={3} fill={accent ? ACCENT : NODE_FILL_2} fillOpacity={accent ? 0.22 : 1} stroke={accent ? ACCENT : LINE} strokeOpacity={accent ? 0.7 : 1} strokeWidth={1} />
            <text {...mono} x={bx + w / 2} y={y + h / 2 + 3.5} textAnchor="middle">{t}</text>
          </g>
        );
      })}
    </g>
  );
}

/* Cache cells, rows are layers and columns are token positions. Animate whole rows from the caller, never cells. */
function CacheGrid({ x, y, cols, rows, cw, ch, gx, gy, outline = false, opacity = 0.4 }: {
  x: number; y: number; cols: number; rows: number; cw: number; ch: number; gx: number; gy: number; outline?: boolean; opacity?: number;
}) {
  const cells: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([r, c]);
  return (
    <g>
      {cells.map(([r, c]) => (
        <rect
          key={`${r}-${c}`}
          x={x + c * (cw + gx)}
          y={y + r * (ch + gy)}
          width={cw}
          height={ch}
          rx={2}
          fill={outline ? 'none' : ACCENT}
          fillOpacity={outline ? undefined : opacity}
          stroke={outline ? LINE_SOFT : undefined}
          strokeWidth={outline ? 1 : undefined}
        />
      ))}
    </g>
  );
}

/* One sequence in a batch slot: a dark prefill segment then a lighter decode run. */
function Seq({ x, y, w, tone }: { x: number; y: number; w: number; tone: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={16} rx={3} fill={tone} fillOpacity={0.26} stroke={tone} strokeOpacity={0.55} strokeWidth={1} />
      <rect x={x} y={y} width={14} height={16} rx={3} fill={tone} fillOpacity={0.8} />
    </g>
  );
}

/* An idle stretch of a slot; with flash set, a tinted copy marks it for that cue window (one group per figure). */
function Idle({ x, y, w, flash = false }: { x: number; y: number; w: number; flash?: boolean }) {
  return flash
    ? <rect x={x} y={y} width={w} height={16} rx={3} fill={ROSE} fillOpacity={0.24} stroke={ROSE} strokeOpacity={0.9} strokeWidth={1} />
    : <rect x={x} y={y} width={w} height={16} rx={3} fill={ROSE} fillOpacity={0.1} stroke={ROSE} strokeOpacity={0.5} strokeWidth={1} strokeDasharray="3 3" />;
}

/* Curtain is 1 unit wide inside a group scaled to the panel width, so --cc-sx 1px equals one panel width.
   CC.slide: the base state is the slid end, so the static frame shows the whole timeline. */
function Timeline({ x, y, w, h, at, t }: { x: number; y: number; w: number; h: number; at: number; t: number }) {
  return (
    <svg x={x} y={y} width={w} height={h} overflow="hidden" aria-hidden="true">
      <g transform={`scale(${w} 1)`}>
        <g className={CC.slide} style={{ ...cue(at, t, 'linear'), '--cc-sx': '1px' } as CSSProperties}>
          <rect x={0} y={0} width={1} height={h} fill={NODE_FILL} />
          <line x1={0} y1={0} x2={0} y2={h} stroke={PAPER} strokeOpacity={0.7} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </g>
      </g>
    </svg>
  );
}

const DRAFT_TOKENS: [string, string, boolean][] = [['the', GREEN, false], ['cache', GREEN, false], ['is', GREEN, false], ['at', AMBER, false], ['every', ROSE, true]];

/* Cover: cache filling on the left, batching slots and a verified draft on the right.
   9.6 s timeline: the prompt lands and prefill writes every layer of the cache, then each decode step reads the whole
   cache; meanwhile the batch timeline runs and refills freed slots, and the draft tokens are checked in one verify
   pass (accept, accept, accept, resample, discard). */
const PROMPT_AT = 0.1;
const PREFILL_AT = 0.8;
const READ_AT = [2.0, 2.8, 3.6];
const DRAFT_AT = 2.4;
const VERIFY_AT = 4.3;
const Cover: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[240, 170, 220]} loop={9.6}>
    <text {...caption} x={40} y={44}>Prefill fills the cache, decode reads it every step</text>
    <text {...caption} x={600} y={44} textAnchor="end">Slots and drafts</text>

    <Panel x={40} y={56} w={320} h={200} />
    {PROMPT.map((t, i) => (
      <g key={`${t}-${i}`} className={CC.rise} style={cue(PROMPT_AT + i * 0.06)}>
        <rect x={56 + i * 34} y={70} width={30} height={18} rx={3} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1} />
        <text {...mono} x={71 + i * 34} y={82.5} textAnchor="middle">{t}</text>
      </g>
    ))}
    <g className={CC.fade} style={cue(0.6)}><Edge d="M190 92V100" uid={uid} /></g>
    <CacheGrid x={56} y={104} cols={8} rows={6} cw={30} ch={16} gx={4} gy={4} outline />
    {[0, 1, 2, 3, 4, 5].map((r) => (
      <g key={r} className={CC.fade} style={cue(PREFILL_AT + r * 0.11, 0.4)}>
        <CacheGrid x={56} y={104 + r * 20} cols={8} rows={1} cw={30} ch={16} gx={4} gy={4} />
      </g>
    ))}
    {READ_AT.map((s) => (
      <g key={s} className={CC.move} style={ride('M56 104 L294 104', s, 0.7)}>
        <rect width={30} height={116} fill={PAPER} fillOpacity={0.16} />
      </g>
    ))}
    <text {...caption} x={56} y={240}>per token: 2 x layers x kv heads x head dim x bytes</text>

    <Panel x={376} y={56} w={224} h={92} />
    <text {...mono} x={392} y={79.5} fill={TEXT_MUTED}>s0</text>
    <text {...mono} x={392} y={101.5} fill={TEXT_MUTED}>s1</text>
    <text {...mono} x={392} y={123.5} fill={TEXT_MUTED}>s2</text>
    <g className={CC.fade} style={cue(0, 0.05)}>
      <Seq x={412} y={68} w={176} tone={ACCENT} />
      <Seq x={412} y={90} w={80} tone={ACCENT} />
      <Seq x={496} y={90} w={92} tone={GREEN} />
      <Seq x={412} y={112} w={124} tone={ACCENT} />
      <Seq x={540} y={112} w={48} tone={GREEN} />
    </g>
    <svg x={412} y={66} width={176} height={64} overflow="hidden" aria-hidden="true">
      <g transform="scale(176 1)">
        <g className={CC.slide} style={{ ...cue(0.8, 4, 'linear'), '--cc-sx': '1px' } as CSSProperties}>
          <rect x={0} y={0} width={1} height={64} fill={NODE_FILL} />
          <line x1={0} y1={0} x2={0} y2={64} stroke={PAPER} strokeOpacity={0.7} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        </g>
      </g>
    </svg>
    <text {...caption} x={392} y={140}>continuous batching: a freed slot is refilled</text>

    <Panel x={376} y={164} w={224} h={92} />
    <text {...caption} x={392} y={182}>draft tokens after one verify pass</text>
    {DRAFT_TOKENS.map(([t], i) => (
      <g key={`d-${t}`} className={CC.rise} style={cue(DRAFT_AT + i * 0.22)}>
        <rect x={392 + i * 42} y={196} width={36} height={22} rx={3} fill={ACCENT} fillOpacity={0.18} stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1} />
        <text {...mono} x={410 + i * 42} y={210.5} textAnchor="middle">{t}</text>
      </g>
    ))}
    <Sweep uid={uid} x={388} y={192} w={212} h={30} at={VERIFY_AT} t={0.8} band={48} />
    {DRAFT_TOKENS.map(([t, tone, dead], i) => (
      <g key={`v-${t}`} className={CC.pop} style={cue(VERIFY_AT + 0.35 + i * 0.12)}>
        <rect x={390 + i * 42} y={194} width={40} height={26} fill={NODE_FILL} />
        <rect x={392 + i * 42} y={196} width={36} height={22} rx={3} fill={tone} fillOpacity={dead ? 0.05 : 0.22} stroke={tone} strokeOpacity={dead ? 0.5 : 0.75} strokeWidth={1} strokeDasharray={dead ? '3 3' : undefined} />
        <text {...mono} x={410 + i * 42} y={210.5} textAnchor="middle" fill={dead ? TEXT_MUTED : tone}>{t}</text>
      </g>
    ))}
    <text {...caption} x={392} y={240}>accept, accept, accept, resample, discard</text>

    <Tag x={40} y={290} text="KV cache" tone="accent" />
    <Tag x={108} y={290} text="paged blocks" />
    <Tag x={196} y={290} text="continuous batching" />
    <Tag x={324} y={290} text="speculative decoding" tone="green" />
    <Tag x={458} y={290} text="fp8 cache" tone="amber" />
    <text {...mono} x={40} y={322}>decode is memory bound: bytes moved per token set the latency floor</text>
  </CoverFrame>
);

/* Figure 1: prefill writes every column of the cache at once; decode reads all of them and appends one.
   9.6 s timeline: the prompt lands and prefill writes all six layers in one pass; on the decode side a read scans every
   cached column, the new token is produced and its K and V column is appended, then the next step reads all of them. */
const PrefillDecode: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 220]} loop={9.6}>
    <text {...caption} x={40} y={44}>Prefill: the whole prompt in one pass</text>
    <text {...caption} x={600} y={44} textAnchor="end">Decode: one token per step</text>

    <Panel x={40} y={56} w={272} h={240} />
    <TokenRow x={56} y={70} w={26} h={18} gap={4} tokens={PROMPT} from={0.1} stagger={0.06} />
    <g className={CC.fade} style={cue(0.6)}>
      <Edge d="M174 92V110" uid={uid} />
      <text {...caption} x={182} y={104}>all positions at once</text>
    </g>
    <CacheGrid x={56} y={116} cols={8} rows={6} cw={26} ch={14} gx={4} gy={4} outline />
    {[0, 1, 2, 3, 4, 5].map((r) => (
      <g key={r} className={CC.fade} style={cue(0.8 + r * 0.11, 0.4)}>
        <CacheGrid x={56} y={116 + r * 18} cols={8} rows={1} cw={26} ch={14} gx={4} gy={4} />
      </g>
    ))}
    <text {...caption} x={56} y={236}>KV cache: one column of K and V per token</text>
    <Tag x={56} y={268} text="compute bound" tone="accent" />
    <Tag x={152} y={268} text="matrix x matrix" />

    <Panel x={328} y={56} w={272} h={240} />
    <TokenRow x={344} y={70} w={22} h={18} gap={5} tokens={PROMPT} />
    <g className={CC.pop} style={cue(2.15)}>
      <rect x={560} y={70} width={22} height={18} rx={3} fill={ACCENT} fillOpacity={0.25} stroke={ACCENT} strokeWidth={1} />
      <text {...mono} x={571} y={82.5} textAnchor="middle" fill={ACCENT}>new</text>
    </g>
    <Edge d="M571 110V94" uid={uid} className={CC.fade} style={cue(2.0)} />
    <CacheGrid x={344} y={116} cols={8} rows={6} cw={22} ch={14} gx={5} gy={4} outline />
    <CacheGrid x={344} y={116} cols={8} rows={6} cw={22} ch={14} gx={5} gy={4} />
    {Array.from({ length: 6 }, (_, r) => (
      <rect key={r} x={560} y={116 + r * 18} width={22} height={14} rx={2} fill={ACCENT} fillOpacity={0.18} stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1} strokeDasharray="2 2" className={CC.fade} style={cue(2.5 + r * 0.09, 0.4)} />
    ))}
    <g transform="translate(344 116)">
      <g className={CC.move} style={ride('M0 0 L189 0', 1.2, 0.7)}>
        <rect width={22} height={104} fill={PAPER} fillOpacity={0.18} />
      </g>
      <g className={CC.move} style={ride('M0 0 L216 0', 3.4, 0.8)}>
        <rect width={22} height={104} fill={PAPER} fillOpacity={0.18} />
      </g>
    </g>
    <text {...caption} x={344} y={236}>reads every column, writes one</text>
    <Tag x={344} y={268} text="memory bound" tone="rose" />
    <Tag x={432} y={268} text="matrix x vector" />

    <text {...mono} x={40} y={320}>FLOPs per byte moved: prefill reads a weight once per prompt, decode reads it once per token</text>
  </CoverFrame>
);

/* Figure 2: four slots under static batching, then the same four under continuous batching. */
const STATIC_1 = [240, 120, 180, 80];
const STATIC_2 = [220, 140, 236, 60];
const CONT: [number, number][][] = [
  [[104, 240], [348, 236]],
  [[104, 120], [228, 180], [412, 176]],
  [[104, 180], [288, 140], [432, 156]],
  [[104, 80], [188, 200], [392, 196]],
];

/* 12 s timeline: both panels run on one clock (a cursor sweeps the shared time axis); once the run is drawn, the idle
   stretches static batching wasted are marked, and the continuous slots are shown with no gap. */
const BATCH_AT = 0.5;
const BATCH_T = 6;
const IDLE_AT = BATCH_AT + BATCH_T + 0.3;
const ContinuousBatching: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 190, 240]} loop={12}>
    <text {...caption} x={40} y={44}>Static batching: four slots, one batch at a time</text>
    <Panel x={40} y={56} w={560} h={112} />
    {STATIC_1.map((w, i) => {
      const y = 68 + i * 22;
      return (
        <g key={`s1-${i}`}>
          <text {...mono} x={52} y={y + 11.5} fill={TEXT_MUTED}>slot {i}</text>
          <g>
            <Seq x={104} y={y} w={w} tone={ACCENT} />
            {w < 240 && <Idle x={104 + w + 4} y={y} w={240 - w - 4} />}
            <Seq x={352} y={y} w={STATIC_2[i]} tone={GREEN} />
            {STATIC_2[i] < 236 && <Idle x={352 + STATIC_2[i] + 4} y={y} w={236 - STATIC_2[i] - 4} />}
          </g>
        </g>
      );
    })}
    <g className={CC.flash} style={cue(IDLE_AT, 1.6)}>
      {STATIC_1.map((w, i) => {
        const y = 68 + i * 22;
        return (
          <g key={`idle-${i}`}>
            {w < 240 && <Idle x={104 + w + 4} y={y} w={240 - w - 4} flash />}
            {STATIC_2[i] < 236 && <Idle x={352 + STATIC_2[i] + 4} y={y} w={236 - STATIC_2[i] - 4} flash />}
          </g>
        );
      })}
    </g>
    <path d="M348 62V154" stroke={LINE} strokeWidth={1} strokeDasharray="3 3" />
    <Timeline x={104} y={64} w={484} h={92} at={BATCH_AT} t={BATCH_T} />
    <text {...caption} x={104} y={162}>the next batch starts only when the longest sequence of this one ends</text>

    <text {...caption} x={40} y={190}>Continuous batching: the scheduler runs at every decode step</text>
    <Panel x={40} y={202} w={560} h={112} />
    {CONT.map((row, i) => {
      const y = 214 + i * 22;
      return (
        <g key={`c-${i}`}>
          <text {...mono} x={52} y={y + 11.5} fill={TEXT_MUTED}>slot {i}</text>
          <g>
            {row.map(([x, w], j) => <Seq key={`${x}-${j}`} x={x} y={y} w={w} tone={j % 2 === 0 ? ACCENT : GREEN} />)}
          </g>
        </g>
      );
    })}
    <Timeline x={104} y={210} w={484} h={92} at={BATCH_AT} t={BATCH_T} />
    {CONT.flatMap((row, i) => row.slice(1).map(([x]) => (
      <Ping key={`join-${i}-${x}`} cx={x} cy={222 + i * 22} r={6} at={BATCH_AT + ((x - 104) / 484) * BATCH_T} tone={GREEN} />
    )))}
    <text {...caption} x={104} y={308}>a slot frees at the next step and the newcomer's prefill runs in that same step</text>

    <Tag x={40} y={336} text="idle slot" tone="rose" />
    <Tag x={112} y={336} text="prefill" tone="accent" />
    <Tag x={172} y={336} text="decode" />
    <Tag x={228} y={336} text="new request joins at the next step" tone="green" />
  </CoverFrame>
);

/* Figure 3: draft proposes five tokens, the target verifies them in one pass, the rule keeps a prefix. */
const DRAFT = ['the', 'cache', 'is', 'read', 'every'];
const RATIO = ['p/q 1.3', 'p/q 0.9', 'p/q 0.6', 'p/q 0.1', 'p/q 0.8'];
const RESULT: [string, string, boolean][] = [['the', GREEN, false], ['cache', GREEN, false], ['is', GREEN, false], ['at', AMBER, false], ['every', ROSE, true]];
const COL = (i: number) => 148 + i * 72;
const HOP = 0.52;
const VERIFY = 3.0;

/* 9.6 s timeline: the draft model hops five times, one token per hop; the target then frames all five positions in
   a single pass and writes every p/q ratio at once (the fourth is rejected), and the result row keeps the accepted
   prefix, the corrected token and the discarded tail. */
const SpeculativeDecoding: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[320, 190, 240]} loop={9.6}>
    <text {...caption} x={40} y={44}>Draft proposes, target verifies, the acceptance rule keeps the target's distribution</text>

    <Panel x={40} y={56} w={560} h={76} />
    <text {...caption} x={56} y={74}>draft model: five cheap sequential steps</text>
    <Edge d="M134 101H146" uid={uid} />
    {DRAFT.map((t, i) => (
      <g key={`hop-${t}`} transform={`translate(${i === 0 ? 94 : COL(i) - 44} 101)`}>
        <Token d={`M0 0 L${i === 0 ? 82 : 72} 0`} at={0.2 + i * HOP} t={0.4} r={2.5} />
      </g>
    ))}
    <g className={CC.rise} style={cue(0)}>
      <rect x={56} y={88} width={76} height={26} rx={3} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1} />
      <text {...mono} x={94} y={104.5} textAnchor="middle" fill={TEXT_MUTED}>context</text>
    </g>
    {DRAFT.map((t, i) => (
      <g key={t}>
        <g className={CC.rise} style={cue(0.55 + i * HOP)}>
          <rect x={COL(i)} y={88} width={56} height={26} rx={3} fill={ACCENT} fillOpacity={0.18} stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1} />
          <text {...mono} x={COL(i) + 28} y={104.5} textAnchor="middle">{t}</text>
        </g>
        {i < 4 && <Edge d={`M${COL(i) + 58} 101H${COL(i) + 70}`} uid={uid} />}
      </g>
    ))}
    <text {...caption} x={508} y={97}>q from five</text>
    <text {...caption} x={508} y={109}>cheap passes</text>

    <Panel x={40} y={148} w={560} h={76} />
    <text {...caption} x={56} y={166}>target model: one forward pass scores all positions in parallel</text>
    <path d="M144 176H496V212H144Z" fill="none" stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1.25} pathLength={1} className={CC.draw} style={cue(VERIFY, 0.75)} />
    {RATIO.map((t, i) => (
      <g key={t} className={CC.fade} style={cue(VERIFY + 0.5)}>
        <rect x={COL(i)} y={180} width={56} height={26} rx={3} fill={i === 3 ? ROSE : ACCENT} fillOpacity={0.14} stroke={i === 3 ? ROSE : ACCENT} strokeOpacity={0.6} strokeWidth={1} />
        <text {...mono} x={COL(i) + 28} y={196.5} textAnchor="middle" fill={i === 3 ? ROSE : undefined}>{t}</text>
      </g>
    ))}
    <Ping cx={COL(3) + 28} cy={193} r={12} at={VERIFY + 0.75} tone={ROSE} />
    <text {...caption} x={508} y={189}>one pass, cost</text>
    <text {...caption} x={508} y={201}>about one token</text>

    <Panel x={40} y={240} w={560} h={76} />
    <text {...caption} x={56} y={258}>result: accepted prefix, one corrected token, the rest discarded</text>
    {RESULT.map(([t, tone, dead], i) => (
      <g key={t} className={CC.pop} style={cue(VERIFY + 1.0 + i * 0.14)}>
        <rect x={COL(i)} y={272} width={56} height={26} rx={3} fill={tone} fillOpacity={dead ? 0.05 : 0.2} stroke={tone} strokeOpacity={dead ? 0.5 : 0.75} strokeWidth={1} strokeDasharray={dead ? '3 3' : undefined} />
        <text {...mono} x={COL(i) + 28} y={288.5} textAnchor="middle" fill={dead ? TEXT_MUTED : tone}>{t}</text>
      </g>
    ))}
    <text {...caption} x={508} y={281}>four tokens from</text>
    <text {...caption} x={508} y={293}>one target pass</text>

    <Tag x={40} y={340} text="accept if u < p/q" tone="green" />
    <Tag x={156} y={340} text="else sample from max(0, p minus q), stop" tone="amber" />
    <Tag x={400} y={340} text="output is exactly p" />
  </CoverFrame>
);

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'llm-inference-internals/prefill-decode': PrefillDecode,
  'llm-inference-internals/continuous-batching': ContinuousBatching,
  'llm-inference-internals/speculative-decoding': SpeculativeDecoding,
};
