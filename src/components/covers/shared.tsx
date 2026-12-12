'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type SVGProps } from 'react';

export const ACCENT = '#1F5EFF';
export const ACCENT_DEEP = '#1F5EFF';
export const NODE_FILL = '#FFFFFF';
export const NODE_FILL_2 = '#EEF2F8';
export const LINE = 'rgba(11,20,38,0.16)';
export const LINE_SOFT = 'rgba(11,20,38,0.07)';
export const TEXT = '#5B6678';
export const TEXT_MUTED = '#8A93A3';
export const GREEN = '#0E9F6E';
export const AMBER = '#D4860B';
export const ROSE = '#E0445E';

export const label: SVGProps<SVGTextElement> = {
  fontFamily: 'inherit',
  fontSize: 10,
  fontWeight: 500,
  letterSpacing: 0.4,
  fill: TEXT,
  fillOpacity: 0.9,
};
export const caption: SVGProps<SVGTextElement> = { ...label, fontSize: 9, fill: TEXT_MUTED, fillOpacity: 1 };
export const mono: SVGProps<SVGTextElement> = { ...label, fontFamily: 'var(--font-mono), ui-monospace, monospace', fontSize: 9 };

/* ---------- Choreography: one timeline per cover (classes and keyframes live in src/app/css/articles.css) ----------
   Give CoverFrame a `loop` (seconds). Every animated node then plays ONCE per loop at its cue `--cc-d`, holds, and all
   holding nodes leave together in the shared reset beat at the end of the loop; a CSS clock inside the frame remounts
   the scene so the next loop starts clean (input, processing, output, settle, reset). The clock is a CSS animation, so
   `.paused` and the off-screen observer stop it with everything else, and a frame that is not live shows the finished
   state (base styles are the final frame; hidden states exist only inside keyframes).
   Rules: a CSS transform replaces an SVG `transform` attribute, so put CC classes on a wrapper <g>, never on a node
   with its own transform. `draw` needs pathLength={1} and a solid stroke. `move` uses an absolute offset path.
   `draw` hides its node until the cue (round caps would leave a dot), so give draw nodes no opacity attribute.
   Cue variables (--cc-d, --cc-t, --cc-e) inherit, so never nest a CC node inside a cued wrapper that sets --cc-t/--cc-e. */
export const CC = {
  fade: 'cc-fade',     // opacity in (expo out), holds
  rise: 'cc-rise',     // opacity + 8px rise (expo out), holds
  pop: 'cc-pop',       // scale from .4 with back-out, holds; for checks, badges, results only
  grow: 'cc-grow',     // scaleX from the left edge (expo out), holds; bars that encode values
  growY: 'cc-growy',   // scaleY from the bottom edge, holds
  draw: 'cc-draw',     // stroke draws in, holds; needs pathLength={1}
  move: 'cc-move',     // token rides an offset path once, then is gone
  sweep: 'cc-sweep',   // processing scan band crosses its box once (see Sweep)
  flash: 'cc-flash',   // highlight on for the cue window --t, then off
  ping: 'cc-ping',     // ring expands and fades once: arrival or rejection
  slide: 'cc-slide',   // translateX(0) to --cc-sx and stays (curtains); base state is the slid end
} as const;

/** Cue a node at `s` seconds into the loop; `t` overrides the class duration, `e` its easing. */
export const cue = (s: number, t?: number, e?: string): CSSProperties =>
  ({ '--cc-d': `${s}s`, ...(t !== undefined ? { '--cc-t': `${t}s` } : {}), ...(e ? { '--cc-e': e } : {}) } as CSSProperties);

/** Offset path plus cue, for CC.move tokens. Paths are absolute (cover coordinates). */
export const ride = (d: string, s: number, t?: number, e?: string): CSSProperties =>
  ({ offsetPath: `path("${d}")`, ...cue(s, t, e) } as CSSProperties);

/** A data token riding a connector once: core dot plus soft halo. */
export function Token({ d, at, t = 0.6, tone = ACCENT, r = 2.4, e }: { d: string; at: number; t?: number; tone?: string; r?: number; e?: string }) {
  return (
    <g className={CC.move} style={ride(d, at, t, e)}>
      <circle r={r + 3} fill={tone} fillOpacity={0.22} />
      <circle r={r} fill={tone} />
    </g>
  );
}

/** A stage working: tinted outline over a panel for the cue window. */
export function Focus({ x, y, w, h, r = 8, at, t = 0.9, tone = ACCENT }: { x: number; y: number; w: number; h: number; r?: number; at: number; t?: number; tone?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={tone} fillOpacity={0.07} stroke={tone} strokeOpacity={0.85} strokeWidth={1.5} className={CC.flash} style={cue(at, t)} />;
}

/** One ring expanding from a point: a token arrived, or was stopped. */
export function Ping({ cx, cy, r = 8, at, tone = ACCENT }: { cx: number; cy: number; r?: number; at: number; tone?: string }) {
  return <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone} strokeWidth={1.5} className={CC.ping} style={cue(at)} />;
}

/** Processing scan: a soft band with a crisp leading edge crosses the box once, clipped to it. */
export function Sweep({ uid, x, y, w, h, at, t = 1.2, band = 56, vertical = false }: { uid: string; x: number; y: number; w: number; h: number; at: number; t?: number; band?: number; vertical?: boolean }) {
  const style = { ...cue(at, t), '--cc-sx': `${(vertical ? h : w) + band}px` } as CSSProperties;
  return (
    <svg x={x} y={y} width={w} height={h} overflow="hidden" aria-hidden="true">
      {vertical
        ? <g transform={`rotate(90) translate(0 ${-w})`}><rect x={-band} y={0} width={band} height={w} fill={`url(#${uid}-sweep)`} className={CC.sweep} style={style} /></g>
        : <rect x={-band} y={0} width={band} height={h} fill={`url(#${uid}-sweep)`} className={CC.sweep} style={style} />}
    </svg>
  );
}

export interface CoverProps {
  uid: string;
  title: string;
  className?: string;
}
export type CoverComponent = (props: CoverProps) => JSX.Element;

interface FrameProps extends CoverProps {
  glow?: [number, number, number];
  /** Loop length in seconds; turns on the shared choreography (CC classes, cue()). */
  loop?: number;
  children: ReactNode;
}

export function CoverFrame({ uid, title, className, glow = [320, 180, 220], loop, children }: FrameProps) {
  const ref = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [gx, gy, gr] = glow;

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '80px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 640 360"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={title}
      className={`${live ? 'cover-live ' : ''}${loop ? 'cc ' : ''}${className ?? ''}`.trim()}
      style={loop ? ({ '--cc-loop': `${loop}s` } as CSSProperties) : undefined}
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#F2F5FA" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`}>
          <stop offset="0" stopColor={ACCENT_DEEP} stopOpacity="0.14" />
          <stop offset="1" stopColor={ACCENT_DEEP} stopOpacity="0" />
        </radialGradient>
        <pattern id={`${uid}-grid`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M32 0H0v32" fill="none" stroke="#0B1426" strokeOpacity="0.05" />
        </pattern>
        <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0l8 4-8 4z" fill={LINE} />
        </marker>
        {loop ? (
          <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0" />
            <stop offset="0.82" stopColor={ACCENT} stopOpacity="0.13" />
            <stop offset="0.97" stopColor={ACCENT} stopOpacity="0.5" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0" />
          </linearGradient>
        ) : null}
      </defs>
      <rect width="640" height="360" fill={`url(#${uid}-bg)`} />
      <rect width="640" height="360" fill={`url(#${uid}-grid)`} />
      <circle cx={gx} cy={gy} r={gr} fill={`url(#${uid}-glow)`} />
      {loop ? (
        /* New key each loop: the scene remounts, so every cue plays again from a clean first frame. */
        <g key={cycle}>
          {children}
          <rect
            className="cc-clock"
            width={1}
            height={1}
            fill="none"
            onAnimationEnd={(e) => { if (e.animationName === 'cc-clock') setCycle((c) => c + 1); }}
          />
        </g>
      ) : children}
    </svg>
  );
}

/* Small reusable primitives so every cover shares one visual language. */
export function Panel({ x, y, w, h, r = 8, fill = NODE_FILL, stroke = LINE, ...rest }: SVGProps<SVGRectElement> & { x: number; y: number; w: number; h: number; r?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={1.25} {...rest} />;
}

export function Edge({ d, uid, dashed = false, className, style, opacity = 1 }: { d: string; uid?: string; dashed?: boolean; className?: string; style?: CSSProperties; opacity?: number }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={LINE}
      strokeWidth={1.25}
      strokeDasharray={dashed ? '4 4' : undefined}
      markerEnd={uid ? `url(#${uid}-arrow)` : undefined}
      className={className}
      style={style}
      opacity={opacity}
    />
  );
}

export function Tag({ x, y, text, tone = 'muted' }: { x: number; y: number; text: string; tone?: 'muted' | 'accent' | 'green' | 'amber' | 'rose' }) {
  const color = tone === 'accent' ? ACCENT : tone === 'green' ? GREEN : tone === 'amber' ? AMBER : tone === 'rose' ? ROSE : TEXT;
  const w = text.length * 5.6 + 12;
  return (
    <g>
      <rect x={x} y={y - 8} width={w} height={16} rx={8} fill={color} fillOpacity={0.12} stroke={color} strokeOpacity={0.35} strokeWidth={1} />
      <text x={x + w / 2} y={y + 3.5} textAnchor="middle" {...caption} fill={color} fillOpacity={0.95}>{text}</text>
    </g>
  );
}
