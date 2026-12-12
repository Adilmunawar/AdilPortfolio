'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, LINE, LINE_SOFT, mono, NODE_FILL_2, Panel, Ping, ROSE, Tag, TEXT, TEXT_MUTED, Token, type CoverComponent } from '../shared';

/* One memory segment: name, gigabytes, colour, opacity. */
type Seg = [string, number, string, number];

/* Persistent state for a 500M parameter model plus the terms that move with precision and checkpointing. */
const segments = (activations: number, castCache: number): Seg[] => [
  ['weights', 2, TEXT, 0.55],
  ['gradients', 2, ACCENT, 0.85],
  ['Adam m and v', 4, AMBER, 0.85],
  ['cast cache', castCache, ACCENT, 0.4],
  ['activations', activations, GREEN, 0.7],
  ['workspace', 2, TEXT_MUTED, 0.45],
];

const ROWS: [string, number, number][] = [
  ['fp32 weights, fp32 Adam', 36, 0],
  ['bf16 autocast, fp32 master weights', 18, 1],
  ['bf16 autocast, checkpointed blocks', 6, 1],
];

const LEGEND = segments(1, 1);

/* A horizontal stacked bar; from `at` seconds each segment grows from its own left edge in order. */
function MemoryBar({ x, y, h, scale, segs, at }: { x: number; y: number; h: number; scale: number; segs: Seg[]; at: number }) {
  let cursor = x;
  return (
    <g>
      {segs.map(([name, gb, fill, opacity], i) => {
        if (gb <= 0) return null;
        const w = gb * scale;
        const sx = cursor;
        cursor += w;
        return <rect key={name} x={sx} y={y} width={w} height={h} fill={fill} fillOpacity={opacity} stroke={LINE_SOFT} strokeWidth={0.5} className={CC.grow} style={cue(at + i * 0.13, 0.55)} />;
      })}
    </g>
  );
}

/* Cover: three bars against a 24 GB card on the left, the levers on the right.
   9.6 s timeline: each configuration allocates its step segment by segment (weights, gradients, Adam state, cast
   cache, activations, workspace), the total lands against the card line, and the levers that produced the next row
   light up as it is built. */
const ROW_AT = (r: number) => 0.3 + r * 1.5;
const LEVER_AT = [1.75, 1.85, 3.25, 4.75, 4.87, 4.99, 5.11];
const Cover: CoverComponent = ({ uid, title, className }) => {
  const scale = 6.4;
  const x0 = 56;
  const card = x0 + 24 * scale;
  const levers = ['autocast bf16', 'GradScaler for fp16', 'checkpoint hot blocks', 'accumulate N micro batches', 'channels_last', 'fused AdamW', 'memory snapshot'];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[220, 170, 220]} loop={9.6}>
      <text {...caption} x={40} y={44}>Peak memory for one training step</text>
      <text {...caption} x={600} y={44} textAnchor="end">What moves it</text>

      <Panel x={40} y={56} w={352} h={240} />
      <path d={`M${card} 66V282`} stroke={ROSE} strokeOpacity={0.7} strokeWidth={1} strokeDasharray="3 3" />
      <text {...caption} x={card} y={78} textAnchor="middle" fill={ROSE}>24 GB card</text>
      {ROWS.map(([name, act, cache], r) => {
        const y = 100 + r * 62;
        const total = 10 + act + cache;
        const over = total > 24;
        return (
          <g key={name}>
            <text {...caption} x={x0} y={y-6}>{name}</text>
            <rect x={x0} y={y} width={total * scale} height={18} fill="none" stroke={LINE_SOFT} strokeWidth={1} strokeDasharray="2 3" />
            <MemoryBar x={x0} y={y} h={18} scale={scale} segs={segments(act, cache)} at={ROW_AT(r)} />
            <g className={CC.rise} style={cue(ROW_AT(r) + 0.85)}>
              <text {...mono} x={x0 + total * scale + 6} y={y + 12.5} fill={over ? ROSE : GREEN}>{total} GB</text>
            </g>
            {over && <Ping cx={card} cy={y + 9} r={7} at={ROW_AT(r) + 0.55} tone={ROSE} />}
          </g>
        );
      })}

      <Panel x={424} y={56} w={176} h={240} />
      {levers.map((s, i) => (
        <g key={s}>
          <rect x={432} y={73 + i * 28} width={160} height={18} rx={4} fill={i === 6 ? GREEN : ACCENT} fillOpacity={0.1} className={CC.flash} style={cue(LEVER_AT[i], 0.9)} />
          <g className={CC.pop} style={cue(LEVER_AT[i] + 0.1)}>
            <circle cx={440} cy={82 + i * 28} r={2.5} fill={i === 6 ? GREEN : ACCENT} fillOpacity={0.9} />
          </g>
          <text {...caption} x={450} y={85 + i * 28}>{s}</text>
        </g>
      ))}

      <Tag x={40} y={324} text="weights + grads + Adam = 16 bytes per param" tone="amber" />
      <Tag x={308} y={324} text="activations scale with batch" tone="green" />
    </CoverFrame>
  );
};

/* Figure 1: the same model under three configurations, with the segments that never move and the one that does.
   9.6 s timeline: each configuration allocates its step segment by segment, the first overruns the card line (ping),
   each total lands at the end of its bar, and the note on the one moving term settles in. */
const BUDGET_AT = (r: number) => 0.3 + r * 1.3;
const MemoryBudget: CoverComponent = ({ uid, title, className }) => {
  const scale = 9;
  const x0 = 64;
  const card = x0 + 24 * scale;
  let lx = 56;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[300, 170, 240]} loop={9.6}>
      <text {...caption} x={40} y={44}>Peak memory, 500M parameters, one micro batch, illustrative</text>
      <text {...caption} x={600} y={44} textAnchor="end">GB</text>

      <Panel x={40} y={56} w={560} h={232} />
      <path d={`M${card} 64V256`} stroke={ROSE} strokeOpacity={0.7} strokeWidth={1} strokeDasharray="3 3" />
      <text {...caption} x={card} y={76} textAnchor="middle" fill={ROSE}>24 GB card</text>
      {ROWS.map(([name, act, cache], r) => {
        const y = 92 + r * 62;
        const total = 10 + act + cache;
        return (
          <g key={name}>
            <text {...caption} x={x0} y={y-6}>{name}</text>
            <MemoryBar x={x0} y={y} h={22} scale={scale} segs={segments(act, cache)} at={BUDGET_AT(r)} />
            <g className={CC.rise} style={cue(BUDGET_AT(r) + 0.85)}>
              <text {...mono} x={x0 + total * scale + 8} y={y + 14.5} fill={total > 24 ? ROSE : GREEN}>{total} GB</text>
            </g>
            {total > 24 && <Ping cx={card} cy={y + 11} r={7} at={BUDGET_AT(r) + 0.7} tone={ROSE} />}
          </g>
        );
      })}
      <g className={CC.fade} style={cue(4.6, 0.6)}>
        <text {...mono} x={x0} y={272} fill={TEXT_MUTED}>8 GB of weights, gradients and Adam moments in every row; only the activation term moves</text>
      </g>

      {LEGEND.map(([name, , fill, opacity]) => {
        const x = lx;
        lx += 14 + name.length * 5.4 + 18;
        return (
          <g key={name}>
            <rect x={x} y={326} width={10} height={10} rx={2} fill={fill} fillOpacity={opacity} />
            <text {...caption} x={x + 14} y={334.5}>{name}</text>
          </g>
        );
      })}
    </CoverFrame>
  );
};

/* Figure 2: six blocks; the dot runs forward through the blocks and back along the lower lane.
   9.6 s timeline: both panels run the same step at constant speed. On the way forward each block stores what it
   keeps (green); on the way back each checkpointed block rebuilds its internals (amber) as the dot reaches it. */
const CheckpointRecompute: CoverComponent = ({ uid, title, className }) => {
  const xs = [104, 180, 256, 332, 408, 484];
  const bw = 56;
  const lane = (y0: number, y1: number) => `M0 0 L460 0 L460 ${y1-y0} L0 ${y1-y0}`;
  /* The lane is 460 forward, 73 down, 460 back; the dot covers it linearly, so distance maps straight to time. */
  const T0 = 0.4;
  const TRIP = 4;
  const LANE = 460 + 73 + 460;
  const atDist = (d: number) => T0 + (d / LANE) * TRIP;
  const stack = (bx: number, y: number, kept: boolean[]) => {
    const mid = bx + bw / 2 - 96;
    return (
      <g>
        <g className={CC.fade} style={cue(atDist(mid), 0.4)}>
          {kept.map((k, j) => (k ? <rect key={j} x={bx + 4 + j * 16} y={y} width={14} height={10} rx={1.5} fill={GREEN} fillOpacity={0.7} /> : null))}
        </g>
        {kept.some((k) => !k) && (
          <g className={CC.pop} style={cue(atDist(LANE - mid))}>
            {kept.map((k, j) => (k ? null : <rect key={j} x={bx + 4 + j * 16} y={y} width={14} height={10} rx={1.5} fill="none" stroke={AMBER} strokeOpacity={0.9} strokeWidth={1} strokeDasharray="2 2" />))}
          </g>
        )}
      </g>
    );
  };
  const panel = (py: number, kept: boolean[], keptText: string) => (
    <g>
      <Panel x={40} y={py} w={560} h={120} />
      <text {...caption} x={48} y={py + 30}>forward</text>
      <text {...caption} x={48} y={py + 103}>backward</text>
      <Edge d={`M96 ${py + 27}H556`} opacity={0.6} />
      <Edge d={`M556 ${py + 27}V${py + 100}`} opacity={0.6} />
      <Edge uid={uid} d={`M556 ${py + 100}H100`} opacity={0.6} />
      {xs.map((bx, i) => (
        <g key={bx}>
          <rect x={bx} y={py + 16} width={bw} height={22} rx={4} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1.25} />
          <text {...mono} x={bx + bw / 2} y={py + 30.5} textAnchor="middle">block {i + 1}</text>
          {stack(bx, py + 48, kept)}
          <text {...mono} x={bx + bw / 2} y={py + 74} textAnchor="middle" fill={TEXT_MUTED}>{keptText}</text>
        </g>
      ))}
      <g transform={`translate(96 ${py + 27})`}>
        <Token d={lane(py + 27, py + 100)} at={T0} t={TRIP} r={3} e="linear" />
      </g>
    </g>
  );
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 240]} loop={9.6}>
      <text {...caption} x={40} y={44}>Store every intermediate</text>
      <text {...caption} x={600} y={44} textAnchor="end">18 tensors alive at the loss</text>
      {panel(56, [true, true, true], 'kept 3')}

      <text {...caption} x={40} y={188}>Checkpoint each block</text>
      <text {...caption} x={600} y={188} textAnchor="end">6 inputs kept, internals rebuilt per block</text>
      {panel(200, [true, false, false], 'kept 1')}

      <Tag x={40} y={340} text="stored for backward" tone="green" />
      <Tag x={172} y={340} text="recomputed in backward" tone="amber" />
      <Tag x={322} y={340} text="about one third more compute" />
    </CoverFrame>
  );
};

/* Figure 3: four micro batches feed one gradient buffer; the optimiser steps once, then the buffer is freed.
   10.4 s timeline: each micro batch runs and adds its slice to .grad, the full buffer feeds one optimizer.step(), the
   gradients are zeroed and the loop returns to the first micro batch; then the activation bars compare one big pass
   (over the card limit) with one micro batch. */
const AccumulationLoop: CoverComponent = ({ uid, title, className }) => {
  const boxes = [56, 132, 208, 284];
  const segW = 73;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[220, 180, 220]} loop={10.4}>
      <text {...caption} x={40} y={44}>One optimiser step from N = 4 micro batches</text>
      <text {...caption} x={600} y={44} textAnchor="end">Activation memory</text>

      <Panel x={40} y={56} w={352} h={256} />
      {boxes.map((bx, i) => (
        <g key={bx}>
          <rect x={bx} y={76} width={64} height={26} rx={4} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1.25} />
          <Focus x={bx} y={76} w={64} h={26} r={4} at={0.2 + i * 0.85} t={0.7} />
          <text {...mono} x={bx + 32} y={93} textAnchor="middle">micro {i + 1}</text>
          <Edge uid={uid} d={`M${56 + i * segW + segW / 2} 102V136`} />
          <Token d={`M${56 + i * segW + segW / 2} 102V136`} at={0.45 + i * 0.85} t={0.4} />
        </g>
      ))}
      <rect x={56} y={140} width={292} height={18} rx={3} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1.25} />
      {boxes.map((_, i) => (
        <rect key={i} x={56 + i * segW} y={140} width={segW} height={18} rx={3} fill={ACCENT} fillOpacity={0.55} className={CC.grow} style={cue(0.8 + i * 0.85, 0.5)} />
      ))}
      <text {...caption} x={56} y={172}>.grad accumulates the sum of loss / N, allocated once</text>

      <Edge uid={uid} d="M316 158V182" />
      <Token d="M316 158V182" at={3.9} t={0.35} tone={GREEN} />
      <rect x={218} y={186} width={130} height={26} rx={4} fill={NODE_FILL_2} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1.25} />
      <Focus x={218} y={186} w={130} h={26} r={4} at={4.2} t={0.9} tone={GREEN} />
      <text {...mono} x={283} y={203} textAnchor="middle" fill={GREEN}>optimizer.step()</text>
      <Edge uid={uid} d="M283 212V222" />
      <Token d="M283 212V222" at={5} t={0.3} />
      <rect x={218} y={226} width={130} height={26} rx={4} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1.25} />
      <Focus x={218} y={226} w={130} h={26} r={4} at={5.25} t={0.8} />
      <text {...mono} x={283} y={243} textAnchor="middle">zero_grad(set_to_none)</text>
      <Edge uid={uid} d="M218 239H48V89H52" dashed />
      <Token d="M218 239H48V89H52" at={5.9} t={1.1} />
      <text {...caption} x={56} y={270}>unscale, clip and step every N micro batches</text>
      <text {...caption} x={56} y={286} fill={AMBER}>BatchNorm still normalises over the micro batch</text>
      <text {...caption} x={56} y={302} fill={TEXT_MUTED}>same mean gradient as one batch of 4 x micro</text>


      <Panel x={424} y={56} w={176} h={256} />
      <path d="M548 72V184" stroke={ROSE} strokeOpacity={0.7} strokeWidth={1} strokeDasharray="3 3" />
      <text {...caption} x={548} y={68} textAnchor="middle" fill={ROSE}>card limit</text>
      <text {...caption} x={440} y={92}>batch of 16 in one pass</text>
      <rect x={440} y={98} width={150} height={12} rx={2} fill={ROSE} fillOpacity={0.7} className={CC.grow} style={cue(6, 0.9)} />
      <Ping cx={548} cy={104} r={6} at={6.2} tone={ROSE} />
      <text {...caption} x={440} y={128}>4 micro batches of 4</text>
      <rect x={440} y={134} width={38} height={12} rx={2} fill={GREEN} fillOpacity={0.8} className={CC.grow} style={cue(6.15, 0.9)} />
      <text {...caption} x={440} y={164}>weights, grads, Adam</text>
      <rect x={440} y={170} width={64} height={12} rx={2} fill={AMBER} fillOpacity={0.8} className={CC.grow} style={cue(6.3, 0.9)} />
      <text {...caption} x={440} y={196} fill={TEXT_MUTED}>persistent, identical in</text>
      <text {...caption} x={440} y={210} fill={TEXT_MUTED}>both cases</text>
      <path d="M440 226H584" stroke={LINE_SOFT} strokeWidth={1} />
      <text {...mono} x={440} y={246}>micro batch: 1/4 of</text>
      <text {...mono} x={440} y={260}>the activation term</text>
      <text {...mono} x={440} y={280} fill={AMBER}>grad buffer stays</text>
      <text {...mono} x={440} y={294} fill={AMBER}>resident between steps</text>

      <Tag x={40} y={334} text="sum of N scaled backward calls" tone="accent" />
      <Tag x={228} y={334} text="step every N" tone="green" />
      <Tag x={315} y={334} text="BN sees the micro batch" tone="amber" />
    </CoverFrame>
  );
};

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'gpu-memory-training-budget/memory-bar': MemoryBudget,
  'gpu-memory-training-budget/checkpoint-recompute': CheckpointRecompute,
  'gpu-memory-training-budget/accumulation-loop': AccumulationLoop,
};
