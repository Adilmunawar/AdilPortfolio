'use client';
import type { CSSProperties } from 'react';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL, Panel, Ping, ROSE, Sweep, Tag, TEXT, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const WHITE = '#0B1426';

/* Data token on a connector, in the coordinates of its translate wrapper (relative path); `at` is in seconds. */
function Pulse({ x, y, path, at, t = 0.4, tone = ACCENT }: { x: number; y: number; path: string; at: number; t?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Token d={path} at={at} t={t} tone={tone} />
    </g>
  );
}

/* A ciphertext line; with `at` (seconds) it grows in from the left edge at that cue. */
function Bar({ x, y, w, h = 4, fill = '#0B1426', o = 0.18, at }: { x: number; y: number; w: number; h?: number; fill?: string; o?: number; at?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} fillOpacity={o} className={at !== undefined ? CC.grow : undefined} style={at !== undefined ? cue(at, 0.7) : undefined} />;
}

function Check({ x, y, tone = GREEN }: { x: number; y: number; tone?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={tone} fillOpacity={0.14} stroke={tone} strokeOpacity={0.6} strokeWidth={1.25} />
      <path d={`M${x - 3} ${y}l2 2.5 4.5-5`} fill="none" stroke={tone} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Lock({ x, y, tone = ACCENT }: { x: number; y: number; tone?: string }) {
  return (
    <g fill="none" stroke={tone} strokeWidth={1.25} strokeLinecap="round">
      <path d={`M${x - 3.5} ${y}v-3a3.5 3.5 0 0 1 7 0v3`} />
      <rect x={x - 5.5} y={y} width={11} height={8} rx={2} fill={tone} fillOpacity={0.15} />
    </g>
  );
}

/* Mock QR: 8x8 cells with three finder squares; deterministic bit pattern. */
function Qr({ x, y, cell = 10 }: { x: number; y: number; cell?: number }) {
  const bits = [
    [1, 1, 1, 0, 1, 1, 1, 1], [1, 0, 1, 0, 0, 1, 0, 1], [1, 1, 1, 0, 1, 1, 1, 1], [0, 0, 0, 1, 0, 0, 0, 0],
    [1, 0, 1, 0, 1, 1, 0, 1], [1, 1, 1, 0, 0, 1, 0, 0], [1, 0, 1, 0, 1, 0, 1, 1], [1, 1, 1, 0, 1, 1, 0, 1],
  ];
  return (
    <g fill={WHITE} fillOpacity={0.85}>
      {bits.map((row, r) => row.map((b, c) => (b ? <rect key={`${r}-${c}`} x={x + c * cell} y={y + r * cell} width={cell - 1.5} height={cell - 1.5} rx={1} /> : null)))}
    </g>
  );
}

/* Countdown ring: the window's arc draws clockwise from twelve o'clock, linear, from `at` for `t` seconds. */
function Ring({ cx, cy, r, tone = ACCENT, at, t }: { cx: number; cy: number; r: number; tone?: string; at: number; t: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={LINE_SOFT} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={tone} strokeWidth={2} strokeLinecap="round" pathLength={1} className={CC.draw} style={cue(at, t, 'linear')} transform={`rotate(-90 ${cx} ${cy})`} />
    </g>
  );
}

/* Cover: QR -> otpauth parse -> sealed vault -> HMAC -> rotating code, with the face gate in front of the view.
   9.6 s timeline: scan the QR, the secret hops stage to stage (each stage works as it arrives), the code appears and
   its 30 s window starts draining, then the face gate checks in front of the view. */
const Cover: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[328, 168, 220]} loop={9.6}>
    <text {...caption} x={40} y={44}>Enrol</text>
    <text {...caption} x={600} y={44} textAnchor="end">Six digits, thirty second windows</text>

    <Panel x={40} y={116} w={96} h={96} stroke={ACCENT} strokeOpacity={0.5} />
    <Qr x={49} y={125} cell={10} />
    <Sweep uid={uid} x={41} y={117} w={94} h={94} at={0.15} t={1.1} band={40} vertical />
    <text {...caption} x={88} y={228} textAnchor="middle">QR scan</text>
    <Edge d="M136 164H168" uid={uid} />
    <Token d="M136 164H168" at={1.25} t={0.45} />

    <Panel x={168} y={132} w={104} h={64} />
    <Focus x={168} y={132} w={104} h={64} at={1.6} t={0.9} />
    <text {...label} x={220} y={154} textAnchor="middle">Parse</text>
    <text {...mono} x={220} y={170} textAnchor="middle" fill={TEXT_MUTED}>otpauth://totp</text>
    <text {...caption} x={220} y={186} textAnchor="middle">base32 to bytes</text>
    <Edge d="M272 164H304" uid={uid} />
    <Token d="M272 164H304" at={2.45} t={0.45} />

    <Panel x={304} y={124} w={104} h={80} stroke={ACCENT} strokeOpacity={0.5} />
    <Focus x={304} y={124} w={104} h={80} at={2.8} t={1} />
    <g className={CC.pop} style={cue(3.2)}><Lock x={396} y={134} /></g>
    <text {...label} x={316} y={146}>Vault</text>
    <text {...mono} x={316} y={164} fill={TEXT_MUTED}>AES-GCM</text>
    <text {...mono} x={316} y={178} fill={TEXT_MUTED}>PBKDF2 key</text>
    <text {...caption} x={316} y={194}>IndexedDB</text>
    <Edge d="M408 164H440" uid={uid} />
    <Token d="M408 164H440" at={3.75} t={0.45} tone={AMBER} />

    <Panel x={440} y={132} w={80} h={64} />
    <Focus x={440} y={132} w={80} h={64} at={4.1} t={0.8} />
    <text {...label} x={480} y={154} textAnchor="middle">HMAC</text>
    <text {...mono} x={480} y={170} textAnchor="middle" fill={TEXT_MUTED}>WebCrypto</text>
    <text {...caption} x={480} y={186} textAnchor="middle">no export</text>
    <Edge d="M520 164H552" uid={uid} />
    <Token d="M520 164H552" at={4.85} t={0.45} tone={GREEN} />

    <Panel x={552} y={116} w={56} h={96} />
    <circle cx={580} cy={146} r={14} fill="none" stroke={LINE_SOFT} strokeWidth={2} />
    <circle cx={580} cy={146} r={14} fill="none" stroke={ACCENT} strokeWidth={2} strokeLinecap="round" pathLength={1} transform="rotate(-90 580 146)" className={CC.draw} style={cue(5.25, 3.4, 'linear')} />
    <text {...caption} x={580} y={149} textAnchor="middle" fill={WHITE}>30 s</text>
    <g className={CC.rise} style={cue(5.2)}>
      <text {...mono} x={580} y={182} textAnchor="middle" fill={WHITE} fontSize={11}>482 913</text>
    </g>
    <text {...caption} x={580} y={200} textAnchor="middle">code</text>

    <Edge d="M580 212V240" uid={uid} dashed />
    <Token d="M580 212V240" at={5.85} t={0.4} tone={AMBER} />
    <Panel x={508} y={240} w={100} h={40} stroke={AMBER} strokeOpacity={0.5} />
    <Focus x={508} y={240} w={100} h={40} at={6.2} t={1.3} tone={AMBER} />
    <text {...label} x={558} y={257} textAnchor="middle">Face gate</text>
    <text {...caption} x={558} y={271} textAnchor="middle">in front of the view</text>
    <circle cx={598} cy={248} r={3} fill={AMBER} />
    <Ping cx={598} cy={248} r={5} at={6.3} tone={AMBER} />

    <Tag x={40} y={300} text="Secret never leaves the device" tone="accent" />
    <Tag x={232} y={300} text="Encrypted at rest" />
    <Tag x={352} y={300} text="Gate, not a key" tone="amber" />
  </CoverFrame>
);

/* Figure: secret lifecycle from QR payload to parsed fields, to the sealed vault, to a non-extractable HMAC key and a code.
   10.4 s timeline: the QR is scanned and its otpauth payload read, the parser works and fills each field before the
   bounds check passes, the vault seals (lock, then ciphertext written), the key is imported for HMAC, and the code
   lands. */
const SecretLifecycle: CoverComponent = ({ uid, title, className }) => {
  const fields: [string, string][] = [
    ['issuer     Example', TEXT_MUTED],
    ['account    adil@…', TEXT_MUTED],
    ['secret     base32 to bytes', WHITE],
    ['algorithm  SHA-1', TEXT_MUTED],
    ['digits     6', TEXT_MUTED],
    ['period     30 s', TEXT_MUTED],
  ];
  const PARSE_AT = 1.75;
  const VAULT_AT = 3.35;
  const HMAC_AT = 4.95;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={10.4}>
      <text {...caption} x={32} y={44}>Scan</text>
      <text {...caption} x={208} y={44}>Parse and normalise</text>
      <text {...caption} x={400} y={44}>Seal at rest</text>
      <text {...caption} x={608} y={44} textAnchor="end">Use</text>

      <Panel x={32} y={60} w={144} h={144} />
      <Qr x={60} y={88} cell={11} />
      <Sweep uid={uid} x={33} y={61} w={142} h={142} at={0.1} t={1.2} band={40} vertical />
      <text {...mono} x={32} y={224} fill={TEXT_MUTED} className={CC.rise} style={cue(1.0)}>otpauth://totp/</text>
      <text {...mono} x={32} y={238} fill={TEXT_MUTED} className={CC.rise} style={cue(1.1)}>Issuer:user?secret=</text>
      <Edge d="M176 132H208" uid={uid} />
      <Pulse x={176} y={132} path="M0 0 L32 0" at={PARSE_AT - 0.4} />

      <Panel x={208} y={60} w={160} h={176} />
      <Focus x={208} y={60} w={160} h={176} at={PARSE_AT} t={1.4} />
      <text {...mono} x={220} y={78} fill={ACCENT}>parseOtpauth(uri)</text>
      {fields.map(([text, fill], i) => (
        <text key={text} {...mono} x={220} y={100 + i * 16} fill={fill} className={CC.rise} style={cue(PARSE_AT + 0.15 + i * 0.1)}>{text}</text>
      ))}
      <g className={CC.pop} style={cue(PARSE_AT + 0.85)}><Check x={226} y={212} /></g>
      <text {...caption} x={238} y={215} className={CC.fade} style={cue(PARSE_AT + 0.9)}>bounds checked, Uint8Array</text>
      <Edge d="M368 132H400" uid={uid} />
      <Pulse x={368} y={132} path="M0 0 L32 0" at={VAULT_AT - 0.4} />

      <Panel x={400} y={60} w={104} h={176} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={400} y={60} w={104} h={176} at={VAULT_AT} t={1.4} />
      <g className={CC.pop} style={cue(VAULT_AT + 0.1)}><Lock x={490} y={70} /></g>
      <text {...label} x={412} y={80}>Vault</text>
      <Tag x={412} y={100} text="AES-GCM" tone="accent" />
      <text {...mono} x={412} y={124} fill={TEXT_MUTED}>salt   16 B</text>
      <text {...mono} x={412} y={140} fill={TEXT_MUTED}>iter   stored</text>
      <text {...mono} x={412} y={156} fill={TEXT_MUTED}>iv     12 B</text>
      <Bar x={412} y={170} w={80} fill={ACCENT} o={0.5} at={VAULT_AT + 0.25} />
      <Bar x={412} y={180} w={64} fill={ACCENT} o={0.4} at={VAULT_AT + 0.37} />
      <Bar x={412} y={190} w={72} fill={ACCENT} o={0.3} at={VAULT_AT + 0.49} />
      <Bar x={412} y={200} w={48} fill={ACCENT} o={0.25} at={VAULT_AT + 0.61} />
      <text {...caption} x={452} y={226} textAnchor="middle">IndexedDB</text>
      <Edge d="M504 132H536" uid={uid} />
      <Pulse x={504} y={132} path="M0 0 L32 0" at={HMAC_AT - 0.4} tone={AMBER} />

      <Panel x={536} y={92} w={72} h={80} />
      <Focus x={536} y={92} w={72} h={80} at={HMAC_AT} t={0.9} />
      <text {...mono} x={572} y={110} textAnchor="middle" fill={ACCENT}>importKey</text>
      <text {...label} x={572} y={130} textAnchor="middle">HMAC</text>
      <text {...caption} x={572} y={146} textAnchor="middle">no export</text>
      <text {...caption} x={572} y={160} textAnchor="middle">session only</text>
      <Edge d="M572 172V196" uid={uid} />
      <Pulse x={572} y={172} path="M0 0 L0 24" at={HMAC_AT + 0.85} t={0.35} tone={GREEN} />
      <Panel x={536} y={196} w={72} h={48} stroke={GREEN} strokeOpacity={0.5} />
      <Ping cx={572} cy={196} r={6} at={HMAC_AT + 1.2} tone={GREEN} />
      <text {...mono} x={572} y={219} textAnchor="middle" fill={WHITE} fontSize={11} className={CC.rise} style={cue(HMAC_AT + 1.3)}>482 913</text>
      <text {...caption} x={572} y={236} textAnchor="middle">6 digits</text>

      <Tag x={32} y={300} text="Uint8Array, never a string" tone="accent" />
      <Tag x={200} y={300} text="Fresh nonce per write" />
      <Tag x={340} y={300} text="Key lives in memory only" tone="green" />
    </CoverFrame>
  );
};

/* Figure: cold start through PBKDF2 to the key; within a session the face gate only guards the rendered codes.
   12.8 s timeline: cold start runs first (passphrase, PBKDF2 derives, the AES key locks, the vault decrypts, the codes
   render and their window starts), then the in-session re-lock: lock, face gate, the key stays in memory and the codes
   come back; last, the no-match branch drops to the passphrase fallback. */
const UnlockFlow: CoverComponent = ({ uid, title, className }) => {
  const rows: [string, string][] = [['GitHub', '482 913'], ['AWS', '105 337'], ['Supabase', '771 020']];
  const CODES_AT = 4.2;
  const RELOCK_AT = 5.0;
  const FALLBACK_AT = 8.5;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={12.8}>
      <text {...caption} x={32} y={44}>Cold start: passphrase to key</text>
      <text {...caption} x={608} y={44} textAnchor="end">Rendered codes</text>

      <Panel x={32} y={86} w={88} h={48} />
      <Focus x={32} y={86} w={88} h={48} at={0.1} t={0.7} />
      <text {...label} x={76} y={106} textAnchor="middle">Passphrase</text>
      <text {...mono} x={76} y={122} textAnchor="middle" fill={TEXT_MUTED}>••••••••</text>
      <Edge d="M120 110H144" uid={uid} />
      <Pulse x={120} y={110} path="M0 0 L24 0" at={0.6} t={0.35} />

      <Panel x={144} y={80} w={104} h={60} stroke={ACCENT} strokeOpacity={0.5} />
      <Focus x={144} y={80} w={104} h={60} at={0.95} t={1.3} />
      <Sweep uid={uid} x={145} y={81} w={102} h={58} at={1.0} t={1.1} band={40} />
      <text {...label} x={196} y={100} textAnchor="middle">PBKDF2</text>
      <text {...mono} x={196} y={116} textAnchor="middle" fill={TEXT_MUTED}>SHA-256</text>
      <text {...caption} x={196} y={131} textAnchor="middle">salt + iterations</text>
      <Edge d="M248 110H272" uid={uid} />
      <Pulse x={248} y={110} path="M0 0 L24 0" at={2.15} t={0.35} />

      <Panel x={272} y={86} w={88} h={48} />
      <Focus x={272} y={86} w={88} h={48} at={2.5} t={0.8} />
      <g className={CC.pop} style={cue(2.6)}><Lock x={350} y={92} /></g>
      <text {...label} x={284} y={106}>AES key</text>
      <text {...caption} x={284} y={122}>non-extractable</text>
      <Edge d="M360 110H384" uid={uid} />
      <Pulse x={360} y={110} path="M0 0 L24 0" at={2.95} t={0.35} />

      <Panel x={384} y={86} w={88} h={48} />
      <Focus x={384} y={86} w={88} h={48} at={3.3} t={0.8} />
      <text {...label} x={428} y={106} textAnchor="middle">Decrypt</text>
      <text {...caption} x={428} y={122} textAnchor="middle">vault opened</text>
      <Edge d="M472 110H504" uid={uid} />
      <Pulse x={472} y={110} path="M0 0 L32 0" at={CODES_AT - 0.45} t={0.45} tone={GREEN} />

      <Panel x={504} y={80} w={104} h={180} />
      <circle cx={596} cy={92} r={3} fill={GREEN} className={CC.pop} style={cue(CODES_AT)} />
      <text {...caption} x={516} y={98}>Codes</text>
      {rows.map(([issuer, code], i) => (
        <g key={issuer} className={CC.rise} style={cue(CODES_AT + 0.05 + i * 0.12)}>
          <text {...caption} x={516} y={122 + i * 40}>{issuer}</text>
          <text {...mono} x={516} y={138 + i * 40} fill={WHITE} fontSize={11}>{code}</text>
          <path d={`M516 ${146 + i * 40}H596`} stroke={LINE_SOFT} />
        </g>
      ))}
      <Ring cx={588} cy={132} r={7} at={CODES_AT + 0.2} t={3} />

      <text {...caption} x={32} y={168}>Re-lock within a session</text>
      <Panel x={32} y={186} w={88} h={48} stroke={AMBER} strokeOpacity={0.5} />
      <Focus x={32} y={186} w={88} h={48} at={RELOCK_AT} t={0.7} tone={AMBER} />
      <text {...label} x={76} y={206} textAnchor="middle">Lock</text>
      <text {...caption} x={76} y={222} textAnchor="middle">idle timer or tap</text>
      <Edge d="M120 210H144" uid={uid} />
      <Pulse x={120} y={210} path="M0 0 L24 0" at={RELOCK_AT + 0.5} t={0.35} tone={AMBER} />

      <Panel x={144} y={176} w={104} h={68} stroke={AMBER} strokeOpacity={0.5} />
      <Focus x={144} y={176} w={104} h={68} at={RELOCK_AT + 0.85} t={1.2} tone={AMBER} />
      <text {...label} x={196} y={196} textAnchor="middle">Face gate</text>
      <text {...mono} x={196} y={212} textAnchor="middle" fill={TEXT_MUTED}>face-api.js</text>
      <text {...caption} x={196} y={228} textAnchor="middle">descriptor distance</text>
      <text {...caption} x={196} y={239} textAnchor="middle">under threshold</text>
      <Edge d="M248 210H272" uid={uid} />
      <Pulse x={248} y={210} path="M0 0 L24 0" at={RELOCK_AT + 2.0} t={0.35} tone={GREEN} />

      <Panel x={272} y={186} w={200} h={48} stroke={LINE} strokeDasharray="4 4" fill={NODE_FILL} />
      <Focus x={272} y={186} w={200} h={48} at={RELOCK_AT + 2.35} t={0.8} tone={GREEN} />
      <text {...label} x={372} y={206} textAnchor="middle">Key stays in memory</text>
      <text {...caption} x={372} y={222} textAnchor="middle">codes hidden, ciphertext untouched</text>
      <Edge d="M472 210H504" uid={uid} />
      <Pulse x={472} y={210} path="M0 0 L32 0" at={RELOCK_AT + 2.8} t={0.45} tone={GREEN} />
      <Ping cx={504} cy={210} r={6} at={RELOCK_AT + 3.25} tone={GREEN} />

      <Edge d="M196 244V272" uid={uid} dashed />
      <Pulse x={196} y={244} path="M0 0 L0 28" at={FALLBACK_AT} t={0.35} tone={ROSE} />
      <Panel x={144} y={272} w={104} h={36} stroke={ROSE} strokeOpacity={0.4} />
      <Focus x={144} y={272} w={104} h={36} at={FALLBACK_AT + 0.35} t={0.9} tone={ROSE} />
      <text {...caption} x={196} y={287} textAnchor="middle" fill={TEXT}>no match</text>
      <text {...caption} x={196} y={300} textAnchor="middle">passphrase fallback</text>

      <Tag x={32} y={330} text="Face is a gate, not a key" tone="accent" />
      <Tag x={194} y={330} text="Cold start always asks for the passphrase" />
      <Tag x={446} y={330} text="Key dropped on unload" tone="rose" />
    </CoverFrame>
  );
};

/* Figure: thirty second windows on a timeline, the playhead sweeping the current window, and the server's acceptance band.
   9.6 s timeline: the four windows lay out, the playhead crosses the current window in step with its progress bar and
   the 30 s ring, the last seconds turn amber, the next window takes over on the boundary, then the server's acceptance
   band and the rejected drift land. */
const CodeRotation: CoverComponent = ({ uid, title, className }) => {
  const windows: [string, string][] = [['c-1', '271 405'], ['c', '482 913'], ['c+1', '930 116'], ['c+2', '554 208']];
  const RUN_AT = 1.0;
  const RUN_T = 4;
  const BOUNDARY_AT = RUN_AT + RUN_T;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 220]} loop={9.6}>
      <text {...caption} x={64} y={44}>Thirty second windows, counter = floor(now / 30)</text>
      <Ring cx={584} cy={52} r={14} at={RUN_AT} t={RUN_T} />
      <text {...caption} x={584} y={55} textAnchor="middle" fill={WHITE}>30 s</text>

      {windows.map(([name, code], i) => {
        const x = 64 + i * 128;
        const current = i === 1;
        return (
          <g key={name} className={CC.rise} style={cue(0.1 + i * 0.1)}>
            <Panel x={x + 8} y={96} w={112} h={40} stroke={current ? ACCENT : LINE} strokeOpacity={current ? 0.6 : 1} />
            <text {...mono} x={x + 64} y={121} textAnchor="middle" fill={current ? WHITE : TEXT_MUTED} fontSize={11}>{code}</text>
            <path d={`M${x} 196V204`} stroke={LINE} strokeWidth={1.25} />
            <text {...mono} x={x + 64} y={220} textAnchor="middle" fill={current ? WHITE : TEXT_MUTED}>{name}</text>
          </g>
        );
      })}
      <path d="M576 196V204" stroke={LINE} strokeWidth={1.25} />
      <path d="M64 200H576" stroke={LINE} strokeWidth={1.25} />

      <rect x={192} y={168} width={128} height={10} rx={5} fill={ACCENT} fillOpacity={0.35} className={CC.grow} style={cue(RUN_AT, RUN_T, 'linear')} />
      {/* Playhead: slides across the current window and rests on the boundary; the outer fade lets it leave in the reset beat. */}
      <g className={CC.fade} style={cue(RUN_AT - 0.4)}>
        <g transform="translate(192 166)">
          <g className={CC.slide} style={{ ...cue(RUN_AT, RUN_T, 'linear'), '--cc-sx': '128px' } as CSSProperties}>
            <path d="M0 0V30" stroke={ACCENT} strokeWidth={1.5} />
            <path d="M-4 -4h8l-4 5z" fill={ACCENT} />
          </g>
        </g>
      </g>
      <text {...caption} x={256} y={160} textAnchor="middle">now, re-rendered on the boundary</text>
      <g className={CC.fade} style={cue(RUN_AT + RUN_T * (104 / 128), 0.4)}>
        <rect x={296} y={168} width={24} height={10} rx={5} fill={AMBER} fillOpacity={0.5} />
        <text {...caption} x={308} y={190} textAnchor="middle" fill={AMBER}>last seconds: fade, show next</text>
      </g>
      <Ping cx={320} cy={173} r={7} at={BOUNDARY_AT} />
      <Focus x={328} y={96} w={112} h={40} at={BOUNDARY_AT + 0.05} t={1} />

      <g className={CC.fade} style={cue(BOUNDARY_AT + 0.6)}>
        <rect x={64} y={236} width={384} height={22} rx={6} fill={GREEN} fillOpacity={0.1} stroke={GREEN} strokeOpacity={0.4} />
        <text {...caption} x={256} y={250} textAnchor="middle" fill={GREEN}>server accepts the current window and one either side</text>
      </g>
      <g className={CC.fade} style={cue(BOUNDARY_AT + 1.0)}>
        <rect x={456} y={236} width={120} height={22} rx={6} fill={ROSE} fillOpacity={0.1} stroke={ROSE} strokeOpacity={0.4} />
        <text {...caption} x={516} y={250} textAnchor="middle" fill={ROSE}>drift beyond: rejected</text>
      </g>

      <Tag x={64} y={300} text="Re-render on the boundary" tone="accent" />
      <Tag x={226} y={300} text="Fade in the last seconds" tone="amber" />
      <Tag x={382} y={300} text="Skew warning from Date header" tone="rose" />
    </CoverFrame>
  );
};

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'adinox-authenticator/secret-lifecycle': SecretLifecycle,
  'adinox-authenticator/unlock-flow': UnlockFlow,
  'adinox-authenticator/code-rotation': CodeRotation,
};
