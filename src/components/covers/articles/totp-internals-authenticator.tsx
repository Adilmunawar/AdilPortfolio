'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE_SOFT, mono, NODE_FILL_2, Panel, Ping, ROSE, Sweep, Tag, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const INK = '#FFFFFF';

/* Elapsed part of the current 30 second step, growing from the left at `at` seconds over `t`. */
function StepBar({ x, y, w, elapsed, at, t = 1.2 }: { x: number; y: number; w: number; elapsed: number; at: number; t?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={4} rx={2} fill={INK} stroke={LINE_SOFT} strokeWidth={1} />
      <rect x={x} y={y} width={elapsed} height={4} rx={2} fill={GREEN} fillOpacity={0.85} className={CC.grow} style={cue(at, t, 'linear')} />
    </g>
  );
}

/* Six digit cells with the code; used by the cover and the pipeline figure. */
function Digits({ x, y, code, tone = GREEN }: { x: number; y: number; code: string; tone?: string }) {
  return (
    <g>
      {code.split('').map((d, i) => (
        <g key={i}>
          <rect x={x + i * 13} y={y} width={11} height={22} rx={3} fill={INK} stroke={tone} strokeOpacity={0.5} strokeWidth={1} />
          <text {...mono} x={x + 5.5 + i * 13} y={y + 15} textAnchor="middle" fill={tone}>{d}</text>
        </g>
      ))}
    </g>
  );
}

/* Card cover: the authenticator, the HOTP function both sides compute, and the verifier.
   9.6 s timeline: the 30 s step drains on the device while K and t go into HOTP, each step of the function runs in
   turn and yields the code, the verifier checks window, constant time compare and the last accepted counter, then the
   same code is replayed and rejected. */
const HOTP_LINES: [string, string | undefined][] = [['K: shared secret', undefined], ['C: floor(t / 30)', undefined], ['HMAC-SHA1(K, C)', ACCENT], ['truncate, mod 10^6', undefined]];
const VERIFY_LINES: [string, string | undefined][] = [['window: 1 step', undefined], ['constant time ==', undefined], ['lastAccepted: C', AMBER]];
const TotpCover: CoverComponent = ({ uid, title, className }) => {
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 220]} loop={9.6}>
      <text {...caption} x={40} y={52}>Device</text>
      <text {...caption} x={320} y={52} textAnchor="middle">Both sides compute</text>
      <text {...caption} x={600} y={52} textAnchor="end">Verifier</text>

      <Panel x={40} y={64} w={152} h={232} r={16} />
      <text {...label} x={56} y={92}>Authenticator</text>
      <text {...caption} x={56} y={118} fill={TEXT_MUTED}>Example</text>
      <Digits x={56} y={126} code="872921" />
      <rect x={56} y={158} width={120} height={4} rx={2} fill={INK} stroke={LINE_SOFT} strokeWidth={1} />
      <rect x={56} y={158} width={72} height={4} rx={2} fill={GREEN} fillOpacity={0.85} className={CC.grow} style={cue(0, 8.6, 'linear')} />
      <text {...caption} x={56} y={190} fill={TEXT_MUTED}>Mail</text>
      <Digits x={56} y={198} code="287082" tone={ACCENT} />
      <rect x={56} y={230} width={120} height={4} rx={2} fill={INK} stroke={LINE_SOFT} strokeWidth={1} />
      <rect x={56} y={230} width={30} height={4} rx={2} fill={GREEN} fillOpacity={0.85} className={CC.grow} style={cue(0, 8.6, 'linear')} />
      <circle cx={61} cy={268} r={3} fill={AMBER} />
      <text {...caption} x={70} y={272} fill={AMBER}>face-api.js gate</text>

      <Panel x={240} y={96} w={160} h={168} />
      <text {...label} x={320} y={120} textAnchor="middle">HOTP(K, C)</text>
      {HOTP_LINES.map(([t, tone], i) => (
        <g key={t}>
          <rect x={248} y={135 + i * 22} width={144} height={15} rx={3} fill={tone ?? ACCENT} fillOpacity={0.12} className={CC.flash} style={cue(1.0 + i * 0.45, 0.6)} />
          <text {...mono} x={256} y={146 + i * 22} fill={tone ?? mono.fill}>{t}</text>
        </g>
      ))}
      <g className={CC.rise} style={cue(2.9)}><text {...mono} x={256} y={234} fill={GREEN}>872921</text></g>

      <Panel x={448} y={96} w={152} h={168} />
      <text {...label} x={464} y={120}>verify</text>
      {VERIFY_LINES.map(([t, tone], i) => (
        <g key={t}>
          <rect x={456} y={135 + i * 22} width={136} height={15} rx={3} fill={tone ?? ACCENT} fillOpacity={0.12} className={CC.flash} style={cue(3.85 + i * 0.45, 0.6)} />
          <text {...mono} x={464} y={146 + i * 22} fill={tone ?? mono.fill}>{t}</text>
        </g>
      ))}
      <rect x={456} y={201} width={136} height={15} rx={3} fill={ROSE} fillOpacity={0.12} className={CC.flash} style={cue(6.1, 1.2)} />
      <text {...mono} x={464} y={212} fill={ROSE}>replay rejected</text>
      <circle cx={584} cy={208} r={3} fill={ROSE} />
      <Ping cx={584} cy={208} r={6} at={6.1} tone={ROSE} />

      <Edge uid={uid} d="M192 180H236" />
      <text {...caption} x={214} y={172} textAnchor="middle">K, t</text>
      <Edge uid={uid} d="M400 180H444" />
      <text {...caption} x={422} y={172} textAnchor="middle">code</text>

      <Token d="M192 180H236" at={0.5} t={0.45} />
      <Token d="M400 180H444" at={3.35} t={0.45} tone={GREEN} />
      <Token d="M400 180H444" at={5.6} t={0.45} tone={ROSE} />

      <Tag x={240} y={312} text="RFC 6238" />
      <Tag x={316} y={312} text="HMAC-SHA1" tone="accent" />
      <Tag x={400} y={312} text="30 s step" tone="green" />
      <Tag x={478} y={312} text="secrets stay local" tone="amber" />
    </CoverFrame>
  );
};

/* Figure: counter and secret into HMAC, the tag, the offset nibble selecting four bytes, six digits out.
   10.4 s timeline: K and C ride into HMAC-SHA1, which runs and emits the 20 byte tag; truncation reads the offset from
   the last nibble, selects four bytes at that offset, clears the top bit and takes mod 10^6, each step lighting with
   its line of arithmetic; the code rides out, its six digits land and the 30 s step starts. */
const HotpPipeline: CoverComponent = ({ uid, title, className }) => {
  const tag = ['1f', '86', '98', '69', '0e', '02', 'ca', '16', '61', '85', '50', 'ef', '7f', '19', 'da', '8e', '94', '5b', '55', '5a'];
  const steps = ['offset = last nibble', '4 bytes at offset', 'clear the top bit', 'mod 1 000 000'];
  const stepAt = [2.6, 3.2, 4.3, 4.75];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 170, 220]} loop={10.4}>
      <text {...caption} x={40} y={56}>Inputs</text>
      <text {...caption} x={260} y={56} textAnchor="middle">Tag</text>
      <text {...caption} x={416} y={56} textAnchor="middle">Dynamic truncation</text>
      <text {...caption} x={600} y={56} textAnchor="end">Code</text>

      <Panel x={40} y={84} w={128} h={124} />
      <text {...label} x={56} y={108}>secret K</text>
      <text {...mono} x={56} y={128} fill={ACCENT}>JBSWY3DPEHPK3PXP</text>
      <text {...label} x={56} y={156}>counter C</text>
      <text {...mono} x={56} y={176}>floor(t / 30)</text>
      <text {...caption} x={56} y={196} fill={TEXT_MUTED}>8 bytes, big-endian</text>

      <Panel x={208} y={84} w={104} h={124} fill={NODE_FILL_2} />
      <Sweep uid={uid} x={208} y={84} w={104} h={124} at={0.8} t={1.0} band={40} />
      <text {...label} x={260} y={116} textAnchor="middle">HMAC-SHA1</text>
      <text {...mono} x={260} y={140} textAnchor="middle" fill={ACCENT}>(K, C)</text>
      <text {...caption} x={260} y={176} textAnchor="middle" fill={TEXT_MUTED}>20 byte tag</text>
      <circle cx={260} cy={158} r={6} fill="none" stroke={ACCENT} strokeOpacity={0.8} strokeWidth={1.25} strokeDasharray="5 4" />

      <Panel x={352} y={84} w={128} h={124} />
      <text {...label} x={368} y={108}>truncate</text>
      {steps.map((s, i) => (
        <g key={s}>
          <rect x={362} y={121 + i * 20} width={112} height={13} rx={3} fill={ACCENT} fillOpacity={0.12} className={CC.flash} style={cue(stepAt[i], 0.7)} />
          <text {...caption} x={368} y={130 + i * 20}>{s}</text>
        </g>
      ))}

      <Panel x={512} y={84} w={88} h={124} />
      <text {...label} x={556} y={108} textAnchor="middle">code</text>
      <g className={CC.rise} style={cue(5.6)}><Digits x={518} y={124} code="872921" /></g>
      <StepBar x={518} y={160} w={78} elapsed={50} at={5.9} t={1.0} />
      <text {...caption} x={556} y={190} textAnchor="middle" fill={TEXT_MUTED}>valid 30 s</text>

      <Edge uid={uid} d="M168 146H204" />
      <Edge uid={uid} d="M312 146H348" />
      <Edge uid={uid} d="M480 146H508" />
      <g transform="translate(168 146)"><Token d="M0 0 L36 0" at={0.3} t={0.45} /></g>
      <g transform="translate(312 146)"><Token d="M0 0 L36 0" at={1.85} t={0.45} /></g>
      <g transform="translate(480 146)"><Token d="M0 0 L28 0" at={5.15} t={0.4} tone={GREEN} /></g>

      <Edge uid={uid} d="M260 208V240" dashed />
      <Token d="M260 208V240" at={1.75} t={0.35} />
      <g className={CC.rise} style={cue(2.0, 0.6)}>
        {tag.map((h, i) => {
          const selected = i >= 10 && i <= 13;
          const last = i === 19;
          const tone = selected ? ACCENT : last ? AMBER : undefined;
          return (
            <g key={i}>
              <rect x={40 + i * 26} y={244} width={24} height={22} rx={3} fill={selected ? ACCENT : INK} fillOpacity={selected ? 0.2 : 1} stroke={tone ?? LINE_SOFT} strokeOpacity={tone ? 0.8 : 1} strokeWidth={1} />
              <text {...mono} x={52 + i * 26} y={259} textAnchor="middle" fill={tone}>{h}</text>
            </g>
          );
        })}
      </g>
      <Ping cx={40 + 19 * 26 + 12} cy={255} r={8} at={2.65} tone={AMBER} />
      <rect x={40 + 10 * 26} y={244} width={102} height={22} rx={3} fill={ACCENT} fillOpacity={0.16} stroke={ACCENT} strokeWidth={1.5} className={CC.flash} style={cue(3.2, 0.9)} />
      <path d="M300 236V232H402V236" fill="none" stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1.25} pathLength={1} className={CC.draw} style={cue(3.25, 0.5)} />
      <g className={CC.fade} style={cue(3.7, 0.3)}>
        <path d="M351 232V222H380V212" fill="none" stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1.25} strokeDasharray="4 4" markerEnd={`url(#${uid}-arrow)`} />
      </g>
      <Token d="M351 232V222H380V212" at={3.7} t={0.5} />
      <g className={CC.fade} style={cue(2.75)}><text {...caption} x={546} y={284} textAnchor="middle" fill={AMBER}>offset nibble</text></g>

      <g className={CC.fade} style={cue(2.85)}><text {...mono} x={40} y={290}>offset = 0x5a &amp; 0x0f = 10</text></g>
      <g className={CC.fade} style={cue(3.8)}><text {...mono} x={40} y={306}>(0x50 &amp; 0x7f) {'<<'} 24 | 0xef {'<<'} 16 | 0x7f {'<<'} 8 | 0x19 = 1357872921</text></g>
      <g className={CC.fade} style={cue(4.85)}><text {...mono} x={40} y={322} fill={GREEN}>1357872921 mod 10^6 = 872921</text></g>

      <Tag x={40} y={344} text="RFC 4226" />
      <Tag x={112} y={344} text="HMAC-SHA1" tone="accent" />
      <Tag x={188} y={344} text="8 byte counter" tone="amber" />
      <Tag x={292} y={344} text="6 digits" tone="green" />
    </CoverFrame>
  );
};

/* Figure: five time steps, the accepted window of three, a device clock running behind the server.
   9.6 s timeline: the five steps and the accepted window land, server now is placed and its step elapses, the device
   clock lands 25 s behind; the device submits its code, the verifier computes C-1, C and C+1 in turn, the match lands
   on C-1 and the skew is stored. */
const TimeWindow: CoverComponent = ({ uid, title, className }) => {
  const steps: [string, string, string][] = [
    ['C-2', 'not computed', TEXT_MUTED],
    ['C-1', '287 082', GREEN],
    ['C', '081 804', ACCENT],
    ['C+1', '050 471', ACCENT],
    ['C+2', 'not computed', TEXT_MUTED],
  ];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 150, 220]} loop={9.6}>
      <text {...caption} x={40} y={56}>Server time in 30 s steps</text>
      <text {...caption} x={600} y={56} textAnchor="end">window: one step either side</text>

      <rect x={150} y={92} width={332} height={88} rx={8} fill={GREEN} fillOpacity={0.06} stroke={GREEN} strokeOpacity={0.4} strokeWidth={1.25} strokeDasharray="4 4" className={CC.fade} style={cue(0.85)} />
      <text {...caption} x={102} y={84} textAnchor="middle" fill={ROSE}>rejected</text>
      <text {...caption} x={316} y={84} textAnchor="middle" fill={GREEN}>accepted</text>
      <text {...caption} x={534} y={84} textAnchor="middle" fill={ROSE}>rejected</text>

      {steps.map(([c, code, tone], i) => (
        <g key={c} className={CC.rise} style={cue(0.2 + i * 0.1)}>
          <rect x={50 + i * 108} y={104} width={104} height={44} rx={6} fill={i === 0 || i === 4 ? INK : NODE_FILL_2} stroke={LINE_SOFT} strokeWidth={1.25} />
          <text {...mono} x={102 + i * 108} y={122} textAnchor="middle" fill={tone === TEXT_MUTED ? TEXT_MUTED : undefined}>{c}</text>
          <text {...caption} x={102 + i * 108} y={140} textAnchor="middle" fill={tone}>{code}</text>
        </g>
      ))}
      {[1, 2, 3].map((i, k) => (
        <rect key={`try${i}`} x={50 + i * 108} y={104} width={104} height={44} rx={6} fill={ACCENT} fillOpacity={0.12} stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1.25} className={CC.flash} style={cue(3.7 + k * 0.4, 0.55)} />
      ))}
      <Ping cx={210} cy={126} r={12} at={5.0} tone={GREEN} />
      <StepBar x={266} y={152} w={104} elapsed={62} at={1.2} t={1.4} />

      <g className={CC.fade} style={cue(1.2)}>
        <path d="M328 96V168" stroke={ACCENT} strokeWidth={1.25} />
        <path d="M324 168l4 6 4-6z" fill={ACCENT} />
      </g>
      <text {...caption} x={328} y={196} textAnchor="middle" fill={ACCENT}>server now</text>

      <g className={CC.fade} style={cue(1.9)}>
        <path d="M241 96V168" stroke={AMBER} strokeWidth={1.25} strokeDasharray="3 3" />
        <path d="M237 168l4 6 4-6z" fill={AMBER} />
      </g>
      <text {...caption} x={241} y={212} textAnchor="middle" fill={AMBER}>device clock, 25 s behind</text>

      <Panel x={40} y={240} w={200} h={64} />
      <Focus x={40} y={240} w={200} h={64} at={2.6} t={0.8} tone={GREEN} />
      <text {...label} x={56} y={264}>device submits</text>
      <text {...mono} x={56} y={286} fill={GREEN}>287 082</text>

      <Panel x={400} y={240} w={200} h={64} />
      <Focus x={400} y={240} w={200} h={64} at={3.6} t={1.8} />
      <text {...label} x={416} y={264}>verifier tries k = -1, 0, +1</text>
      <g className={CC.fade} style={cue(5.15)}><text {...mono} x={416} y={286} fill={GREEN}>match at k = -1, skew stored</text></g>

      <Edge uid={uid} d="M240 272H396" />
      <text {...caption} x={318} y={264} textAnchor="middle" fill={TEXT_MUTED}>three HMACs, one match</text>
      <g transform="translate(240 272)"><Token d="M0 0 L156 0" at={2.9} t={0.7} tone={GREEN} /></g>

      <Tag x={40} y={332} text="30 s step" />
      <Tag x={116} y={332} text="window 1" tone="accent" />
      <Tag x={190} y={332} text="rate limit the verifier" tone="amber" />
      <Tag x={344} y={332} text="drift is measured, not guessed" tone="green" />
    </CoverFrame>
  );
};

/* Figure: the same code submitted twice; the cache records the counter and refuses the second use.
   10.4 s timeline: attempt 1 rides client to server to cache, the counter is newer so C-1 is stored and the code is
   accepted back to the client; attempt 2 rides the same path, the cache already holds C-1, so it is rejected without
   any HMAC and the rejection rides back. */
const ReplayCache: CoverComponent = ({ uid, title, className }) => {
  const lanes: [number, string][] = [[96, 'Client'], [176, 'Server'], [256, 'Cache']];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[300, 176, 220]} loop={10.4}>
      <text {...caption} x={40} y={56}>Same code, twice inside the window</text>
      <text {...caption} x={600} y={56} textAnchor="end">second use rejected before any HMAC</text>

      {lanes.map(([y, name]) => (
        <g key={name}>
          <text {...label} x={40} y={y + 4}>{name}</text>
          <path d={`M112 ${y}H456`} stroke={LINE_SOFT} strokeWidth={1.25} />
        </g>
      ))}

      {/* attempt 1 */}
      <Edge uid={uid} d="M176 100V170" />
      <text {...mono} x={168} y={140} textAnchor="end" fill={ACCENT}>287 082</text>
      <Edge uid={uid} d="M176 180V250" />
      <text {...caption} x={184} y={220}>{'counter > last?'}</text>
      <Edge uid={uid} d="M200 252V182" />
      <g className={CC.fade} style={cue(1.65)}><text {...caption} x={208} y={200} fill={GREEN}>store C-1</text></g>
      <path d="M200 172V102" fill="none" stroke={GREEN} strokeOpacity={0.8} strokeWidth={1.25} markerEnd={`url(#${uid}-arrow)`} />
      <g className={CC.fade} style={cue(2.95)}><text {...caption} x={208} y={140} fill={GREEN}>accepted</text></g>

      {/* attempt 2 */}
      <Edge uid={uid} d="M336 100V170" />
      <text {...mono} x={328} y={140} textAnchor="end" fill={ACCENT}>287 082 again</text>
      <Edge uid={uid} d="M336 180V250" />
      <g className={CC.fade} style={cue(4.85)}><text {...caption} x={344} y={220} fill={ROSE}>{'C-1 <= last'}</text></g>
      <path d="M360 252V182" fill="none" stroke={ROSE} strokeOpacity={0.8} strokeWidth={1.25} markerEnd={`url(#${uid}-arrow)`} />
      <g className={CC.fade} style={cue(5.05)}><text {...caption} x={368} y={200} fill={ROSE}>reject</text></g>
      <path d="M360 172V102" fill="none" stroke={ROSE} strokeOpacity={0.8} strokeWidth={1.25} markerEnd={`url(#${uid}-arrow)`} />
      <g className={CC.fade} style={cue(6.25)}><text {...caption} x={368} y={140} fill={ROSE}>rejected</text></g>
      <g className={CC.fade} style={cue(5.0)}><text {...caption} x={344} y={238} fill={ROSE}>no HMAC computed</text></g>

      <Panel x={480} y={140} w={120} h={80} stroke={ACCENT} strokeOpacity={0.5} />
      <text {...caption} x={540} y={158} textAnchor="middle">lastAccepted</text>
      <rect x={490} y={166} width={100} height={20} rx={4} fill={INK} stroke={LINE_SOFT} strokeWidth={1} />
      <rect x={490} y={166} width={100} height={20} rx={4} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeOpacity={0.8} strokeWidth={1.25} className={CC.flash} style={cue(1.5, 0.9)} />
      <rect x={490} y={166} width={100} height={20} rx={4} fill={ROSE} fillOpacity={0.12} stroke={ROSE} strokeOpacity={0.8} strokeWidth={1.25} className={CC.flash} style={cue(4.75, 0.8)} />
      <g className={CC.rise} style={cue(1.6)}><text {...mono} x={498} y={180} fill={GREEN}>acct: C-1</text></g>
      <text {...caption} x={540} y={208} textAnchor="middle" fill={TEXT_MUTED}>written on attempt 1</text>

      <g transform="translate(176 100)"><Token d="M0 0 L0 70" at={0.3} t={0.55} /></g>
      <g transform="translate(176 180)"><Token d="M0 0 L0 70" at={0.95} t={0.55} /></g>
      <g transform="translate(200 252)"><Token d="M0 0 L0 -70" at={1.7} t={0.55} tone={GREEN} /></g>
      <g transform="translate(200 172)"><Token d="M0 0 L0 -70" at={2.35} t={0.55} tone={GREEN} /></g>
      <Ping cx={200} cy={102} r={6} at={2.9} tone={GREEN} />
      <g transform="translate(336 100)"><Token d="M0 0 L0 70" at={3.6} t={0.55} /></g>
      <g transform="translate(336 180)"><Token d="M0 0 L0 70" at={4.25} t={0.55} /></g>
      <g transform="translate(360 252)"><Token d="M0 0 L0 -70" at={5.0} t={0.55} tone={ROSE} /></g>
      <g transform="translate(360 172)"><Token d="M0 0 L0 -70" at={5.65} t={0.55} tone={ROSE} /></g>
      <Ping cx={360} cy={102} r={6} at={6.2} tone={ROSE} />

      <Edge uid={uid} d="M112 300H456" />
      <text {...caption} x={464} y={304}>time</text>
      <text {...mono} x={176} y={320} textAnchor="middle">attempt 1</text>
      <text {...mono} x={336} y={320} textAnchor="middle">attempt 2</text>
      <text {...caption} x={176} y={336} textAnchor="middle" fill={GREEN}>12:00:07, accepted</text>
      <text {...caption} x={336} y={336} textAnchor="middle" fill={ROSE}>12:00:19, replayed</text>
    </CoverFrame>
  );
};

export const COVER: CoverComponent = TotpCover;

export const FIGURES: Record<string, CoverComponent> = {
  'totp-internals-authenticator/hotp-pipeline': HotpPipeline,
  'totp-internals-authenticator/time-window': TimeWindow,
  'totp-internals-authenticator/replay-cache': ReplayCache,
};
