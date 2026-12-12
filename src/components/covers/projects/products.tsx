'use client';
import {
  ACCENT, ACCENT_DEEP, AMBER, CC, CoverFrame, Edge, Focus, GREEN, LINE, LINE_SOFT, NODE_FILL, NODE_FILL_2, Panel, Ping, ROSE, Sweep, TEXT, TEXT_MUTED, Tag, Token,
  caption, cue, label, mono, type CoverComponent,
} from '../shared';

const WHITE = '#0B1426';
const INK = '#FFFFFF';

/* Placeholder text lines (4px bars). */
function Lines({ x, y, widths, step = 12 }: { x: number; y: number; widths: number[]; step?: number }) {
  return (
    <g fill="#0B1426" fillOpacity={0.12}>
      {widths.map((w, i) => <rect key={i} x={x} y={y + i * step} width={w} height={4} rx={2} />)}
    </g>
  );
}

function Phone({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <Panel x={x} y={y} w={w} h={h} r={20} />
      <rect x={x + w / 2 - 16} y={y + 12} width={32} height={4} rx={2} fill={LINE} />
      <rect x={x + 8} y={y + 24} width={w - 16} height={h - 48} rx={8} fill={INK} stroke={LINE_SOFT} strokeWidth={1.25} />
      <circle cx={x + w / 2} cy={y + h - 12} r={4} fill="none" stroke={LINE} strokeWidth={1.25} />
    </g>
  );
}

function Bubble({ x, y, w, text, mine, className }: { x: number; y: number; w: number; text: string; mine?: boolean; className?: string }) {
  return (
    <g className={className}>
      <rect x={x} y={y} width={w} height={20} rx={8} fill={mine ? ACCENT : NODE_FILL_2} fillOpacity={mine ? 0.28 : 1} stroke={mine ? ACCENT : LINE_SOFT} strokeOpacity={mine ? 0.5 : 1} strokeWidth={1.25} />
      <text {...mono} x={x + w / 2} y={y + 13} fontSize={8} textAnchor="middle" fill={mine ? WHITE : TEXT}>{text}</text>
    </g>
  );
}

/* Prompt bar, 2x2 generation grid filling in, Genkit -> Gemini pipeline, settings.
   Timeline (9.6s): prompt and settings, Generate pressed, Genkit then Gemini work, 4 images out, the tiles render in turn. */
const AdiFlux: CoverComponent = ({ uid, title, className }) => {
  const tiles = [[40, 120], [176, 120], [40, 232], [176, 232]];
  const rows: [string, string][] = [['model', 'gemini-2.0-flash'], ['size', '1024 × 1024'], ['count', '4'], ['seed', '48213']];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[168, 224, 176]} loop={9.6}>
      <defs>
        <linearGradient id={`${uid}-tile`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ACCENT_DEEP} stopOpacity="0.55" />
          <stop offset="1" stopColor={ACCENT} stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <text {...caption} x="40" y="44">Prompt</text>
      <Tag x={540} y={44} text="no login" tone="green" />

      <rect x="40" y="64" width="560" height="32" rx="8" fill={INK} stroke={ACCENT} strokeOpacity="0.45" strokeWidth="1.25" />
      <text {...mono} x="56" y="84" fill={WHITE} fillOpacity="0.9" className={CC.fade} style={cue(0.1)}>neon fox, rain</text>
      <rect x="520" y="70" width="72" height="20" rx="5" fill={ACCENT} fillOpacity="0.16" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="1.25" />
      <text {...caption} x="556" y="83.5" textAnchor="middle" fill={WHITE}>Generate</text>
      <Focus x={520} y={70} w={72} h={20} r={5} at={0.9} t={0.5} />
      <Ping cx={556} cy={80} r={10} at={1.1} />

      {tiles.map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width="120" height="96" rx="8" fill={`url(#${uid}-tile)`} stroke={LINE} strokeWidth="1.25" />
          <Sweep uid={uid} x={x} y={y} w={120} h={96} at={3.2 + i * 0.15} t={0.8} />
          <g className={CC.fade} style={cue(3.7 + i * 0.15)} fill="#0B1426">
            <circle cx={x + 88} cy={y + 28} r="8" fillOpacity="0.4" />
            <path d={`M${x + 8} ${y + 84}l28-32 20 20 16-16 40 28z`} fillOpacity="0.2" />
          </g>
          <text {...mono} x={x + 10} y={y + 18} fontSize="8">0{i + 1}</text>
        </g>
      ))}

      <text {...caption} x="328" y="136">Pipeline</text>
      <Tag x={328} y={160} text="Genkit" tone="accent" />
      <Focus x={326} y={150} w={50} h={20} r={10} at={1.3} t={0.5} />
      <Edge d="M384 160h32" uid={uid} />
      <Token d="M384 160h32" at={1.7} t={0.4} />
      <Tag x={424} y={160} text="Gemini" tone="accent" />
      <Focus x={422} y={150} w={50} h={20} r={10} at={2.1} t={0.6} />
      <Edge d="M480 160h32" uid={uid} />
      <Token d="M480 160h32" at={2.6} t={0.4} />
      <g className={CC.pop} style={cue(3.0)}><Tag x={520} y={160} text="4 images" /></g>

      <Panel x={328} y={192} w={272} h={136} />
      <text {...caption} x="344" y="212">Settings</text>
      {rows.map(([k, v], i) => {
        const y = 236 + i * 24;
        return (
          <g key={k} className={CC.rise} style={cue(0.3 + i * 0.1)}>
            <path d={`M344 ${y - 16}h240`} stroke={LINE_SOFT} strokeWidth="1.25" />
            <text {...mono} x="344" y={y}>{k}</text>
            <text {...mono} x="584" y={y} textAnchor="end" fill={WHITE} fillOpacity="0.85">{v}</text>
          </g>
        );
      })}
    </CoverFrame>
  );
};

/* Photo canvas with a marquee around an object being removed, swatches, layers, edit prompt.
   Timeline (9.6s): edit prompt, marquee selects the sign, mask scan, layers update in order, upscale settles. */
const AdiMage: CoverComponent = ({ uid, title, className }) => {
  const swatches = ['#1d3a6e', '#2a6f5a', '#6e3a5a', '#4a4f5c', '#c9a15a', WHITE];
  const layers: [string, boolean][] = [['Upscaled', true], ['Background', false], ['Object mask', false], ['Original', false]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[216, 176, 176]} loop={9.6}>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f3f78" />
          <stop offset="1" stopColor="#0f1727" />
        </linearGradient>
      </defs>
      <text {...caption} x="40" y="44">Canvas</text>
      <text {...caption} x="424" y="44">Layers</text>

      <Panel x={40} y={64} w={352} h={232} />
      <rect x="48" y="72" width="336" height="216" rx="4" fill={`url(#${uid}-sky)`} />
      <circle cx="320" cy="112" r="14" fill="#0B1426" fillOpacity="0.12" />
      <path d="M48 224Q120 168 192 216T336 200L384 224V288H48z" fill="#182238" />
      <g stroke={TEXT} strokeWidth="1.25" fill={NODE_FILL_2} opacity="0.55">
        <rect x="216" y="128" width="36" height="20" rx="2" />
        <path d="M234 148v52" />
      </g>
      <rect x="208" y="120" width="56" height="88" fill="none" stroke={ACCENT} strokeWidth="1.25" strokeDasharray="4 4" className={CC.fade} style={cue(1.0)} />
      {[[208, 120], [264, 120], [208, 208], [264, 208]].map(([x, y], i) => <rect key={i} x={x - 2} y={y - 2} width="4" height="4" fill={ACCENT} className={CC.pop} style={cue(1.2 + i * 0.06)} />)}
      <Sweep uid={uid} x={208} y={120} w={56} h={88} at={1.6} t={1} band={40} vertical />
      <g className={CC.pop} style={cue(1.7)}><Tag x={208} y={232} text="removing" tone="accent" /></g>

      <text {...caption} x="40" y="316">Background</text>
      {swatches.map((c, i) => <rect key={c} x={112 + i * 24} y="308" width="16" height="12" rx="3" fill={c} stroke={i === 0 ? ACCENT : LINE} strokeWidth="1.25" />)}
      <Ping cx={120} cy={314} r={9} at={3.5} />
      <g className={CC.pop} style={cue(4.4)}><Tag x={272} y={316} text="upscale 2x" tone="green" /></g>

      <Panel x={424} y={64} w={176} h={136} />
      {layers.map(([name, on], i) => {
        const y = 88 + i * 32;
        return (
          <g key={name}>
            {on && <rect x="432" y={y - 12} width="160" height="24" rx="4" fill={ACCENT} fillOpacity="0.12" className={CC.fade} style={cue(4.0)} />}
            {i === 1 && <Focus x={432} y={y - 12} w={160} h={24} r={4} at={3.4} t={0.6} />}
            {i === 2 && <Focus x={432} y={y - 12} w={160} h={24} r={4} at={2.8} t={0.6} />}
            <rect x="440" y={y - 7} width="20" height="14" rx="2" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
            <text {...caption} x="468" y={y + 3} fill={on ? WHITE : TEXT_MUTED}>{name}</text>
            <circle cx="580" cy={y} r="3" fill={on ? GREEN : 'none'} stroke={on ? 'none' : LINE} strokeWidth="1.25" className={on ? CC.pop : undefined} style={on ? cue(4.1) : undefined} />
          </g>
        );
      })}

      <Panel x={424} y={216} w={176} h={80} />
      <text {...caption} x="436" y="236">Edit prompt</text>
      <rect x="436" y="248" width="152" height="24" rx="6" fill={INK} stroke={ACCENT} strokeOpacity="0.45" strokeWidth="1.25" />
      <Focus x={436} y={248} w={152} h={24} r={6} at={0.1} t={0.8} />
      <text {...mono} x="446" y="263.5" fill={WHITE} fillOpacity="0.9" className={CC.fade} style={cue(0.2)}>remove the sign</text>
      <Tag x={424} y={316} text="Google GenAI" />
    </CoverFrame>
  );
};

/* HR dashboard: sidebar, KPI tiles, monthly bars, employee table, payroll progress.
   Timeline (9.6s): dashboard opens, KPIs land, monthly attendance bars rise, staff rows fill, payroll run progresses, exports appear. */
const AdiCorp: CoverComponent = ({ uid, title, className }) => {
  const nav = ['Dashboard', 'Employees', 'Attendance', 'Leave', 'Payroll', 'Events'];
  const kpis: [string, string, string, string][] = [['Attendance', '96.4%', '+1.2%', GREEN], ['Leave', '14', 'pending', AMBER], ['Payroll', '$182k', 'processed', GREEN]];
  const bars = [48, 56, 40, 64, 60, 72, 52, 68];
  const staff: [string, string, string][] = [['A. Khan', 'in', GREEN], ['S. Malik', 'leave', AMBER], ['R. Ahmed', 'in', GREEN]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[280, 192, 200]} loop={9.6}>
      <text {...caption} x="160" y="44">HR dashboard</text>
      <g className={CC.pop} style={cue(4.4)}><Tag x={520} y={44} text="PDF" tone="rose" /></g>
      <g className={CC.pop} style={cue(4.52)}><Tag x={560} y={44} text="XLSX" tone="green" /></g>

      <Panel x={40} y={40} w={104} h={280} />
      <rect x="52" y="52" width="12" height="12" rx="3" fill={ACCENT} />
      <text {...label} x="70" y="62">AdiCorp</text>
      {nav.map((n, i) => {
        const y = 96 + i * 24;
        return (
          <g key={n}>
            {i === 0 && <rect x="48" y={y - 12} width="88" height="18" rx="4" fill={ACCENT} fillOpacity="0.12" className={CC.fade} style={cue(0.1)} />}
            <rect x="56" y={y - 8} width="8" height="8" rx="2" fill={i === 0 ? ACCENT : LINE} />
            <text {...caption} x="72" y={y} fill={i === 0 ? WHITE : TEXT_MUTED}>{n}</text>
          </g>
        );
      })}
      <circle cx="60" cy="296" r="8" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
      <text {...caption} x="76" y="299">Admin</text>

      {kpis.map(([name, val, note, tone], i) => {
        const x = 160 + i * 152;
        return (
          <g key={name} className={CC.rise} style={cue(0.3 + i * 0.12)}>
            <Panel x={x} y={56} w={136} h={56} />
            <text {...caption} x={x + 12} y="76">{name}</text>
            <text {...label} x={x + 12} y="100" fontSize="14" fill={WHITE}>{val}</text>
            <text {...caption} x={x + 124} y="100" textAnchor="end" fill={tone}>{note}</text>
          </g>
        );
      })}

      <Panel x={160} y={128} w={240} h={128} />
      <text {...caption} x="172" y="148">Monthly attendance</text>
      <path d="M172 236h216" stroke={LINE_SOFT} strokeWidth="1.25" />
      {[0, 1, 2, 3].map((g) => (
        <g key={g} className={CC.growY} style={cue(1.0 + g * 0.12)} fill={ACCENT}>
          {[0, 1].map((k) => {
            const i = g * 2 + k;
            return <rect key={i} x={172 + i * 28} y={236 - bars[i]} width="16" height={bars[i]} rx="2" fillOpacity={0.4 + k * 0.35} />;
          })}
        </g>
      ))}
      {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A'].map((m, i) => <text key={i} {...caption} x={180 + i * 28} y="250" fontSize="8" textAnchor="middle">{m}</text>)}

      <Panel x={416} y={128} w={184} h={128} />
      <path d="M416 136q0-8 8-8h168q8 0 8 8v14H416z" fill={ACCENT} fillOpacity="0.12" />
      <text {...mono} x="428" y="143" fontSize="8">employee</text>
      <text {...mono} x="588" y="143" fontSize="8" textAnchor="end">status</text>
      {staff.map(([name, st, tone], i) => {
        const y = 172 + i * 28;
        return (
          <g key={name} className={CC.rise} style={cue(1.8 + i * 0.12)}>
            {i > 0 && <path d={`M424 ${y - 14}h168`} stroke={LINE_SOFT} strokeWidth="1.25" />}
            <circle cx="434" cy={y - 3} r="6" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
            <text {...caption} x="448" y={y} fill={WHITE}>{name}</text>
            <circle cx="548" cy={y - 3} r="2.5" fill={tone} />
            <text {...caption} x="556" y={y} fill={tone}>{st}</text>
          </g>
        );
      })}

      <Panel x={160} y={272} w={440} h={48} />
      <text {...caption} x="172" y="292">Payroll run</text>
      <text {...mono} x="588" y="292" textAnchor="end" fill={WHITE} className={CC.pop} style={cue(4.0)}>75%</text>
      <rect x="172" y="300" width="416" height="6" rx="3" fill={LINE_SOFT} />
      <rect x="172" y="300" width="312" height="6" rx="3" fill={ACCENT} fillOpacity="0.8" className={CC.grow} style={cue(2.5, 1.6)} />
    </CoverFrame>
  );
};

/* Phone with three TOTP entries and countdown rings, QR scan glyph, face-unlock badge, local vault.
   Timeline (9.6s): QR code scanned, face unlock scans and passes, the codes appear, the local vault settles. */
const AdiNox: CoverComponent = ({ uid, title, className }) => {
  const entries: [string, string, number, string][] = [['GitHub', '482 913', 40, ACCENT], ['Google', '057 261', 22, ACCENT], ['Supabase', '930 448', 8, AMBER]];
  const finders = [[72, 112], [120, 112], [72, 160]];
  const modules = [[96, 112], [104, 120], [96, 128], [112, 128], [76, 136], [88, 140], [100, 140], [116, 144], [128, 136], [96, 152], [108, 156], [124, 156], [100, 168], [116, 168], [128, 168]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[288, 176, 184]} loop={9.6}>
      <text {...caption} x="40" y="44">Authenticator</text>
      <text {...caption} x="600" y="44" textAnchor="end">Biometric lock</text>

      <Phone x={208} y={40} w={160} h={280} />
      <text {...caption} x="228" y="84">Codes</text>
      <text {...caption} x="348" y="84" textAnchor="end">+</text>
      {entries.map(([issuer, code, dash, tone], i) => {
        const y = 96 + i * 64;
        return (
          <g key={issuer} className={CC.rise} style={cue(3.4 + i * 0.15)}>
            <rect x="224" y={y} width="128" height="56" rx="6" fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth="1.25" />
            <text {...caption} x="234" y={y + 18}>{issuer}</text>
            <text {...mono} x="234" y={y + 42} fontSize="13" letterSpacing={1} fill={WHITE}>{code}</text>
            <circle cx="332" cy={y + 28} r="10" fill="none" stroke={LINE_SOFT} strokeWidth="1.25" />
            <circle cx="332" cy={y + 28} r="10" fill="none" stroke={tone} strokeWidth="1.25" strokeDasharray={`${dash} 62.8`} transform={`rotate(-90 332 ${y + 28})`} />
          </g>
        );
      })}

      <path d="M56 112v-16h16M136 96h16v16M152 176v16h-16M72 192H56v-16" fill="none" stroke={ACCENT} strokeWidth="1.25" />
      {finders.map(([x, y], i) => (
        <g key={`${x}-${y}`} fill={TEXT} className={CC.pop} style={cue(0.1 + i * 0.1)}>
          <rect x={x} y={y} width="16" height="16" rx="2" fill="none" stroke={TEXT} strokeWidth="1.25" />
          <rect x={x + 5} y={y + 5} width="6" height="6" rx="1" />
        </g>
      ))}
      <g fill={TEXT} fillOpacity="0.7" className={CC.fade} style={cue(0.45)}>
        {modules.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" rx="1" />)}
      </g>
      <Sweep uid={uid} x={56} y={96} w={96} h={96} at={0.6} t={1} band={40} vertical />
      <text {...caption} x="104" y="216" textAnchor="middle">Scan to add</text>
      <g className={CC.pop} style={cue(1.6)}><Tag x={72} y={248} text="local only" /></g>

      <circle cx="504" cy="136" r="40" fill={NODE_FILL} stroke={LINE} strokeWidth="1.25" />
      <circle cx="504" cy="128" r="10" fill="none" stroke={TEXT} strokeWidth="1.25" />
      <path d="M484 160q20-18 40 0" fill="none" stroke={TEXT} strokeWidth="1.25" />
      <path d="M476 120v-12h12M520 108h12v12M532 152v12h-12M488 164h-12v-12" fill="none" stroke={ACCENT} strokeWidth="1.25" className={CC.fade} style={cue(1.8)} />
      <Sweep uid={uid} x={476} y={108} w={56} h={56} at={2.0} t={1} band={32} vertical />
      <g className={CC.pop} style={cue(3.1)}>
        <circle cx="544" cy="172" r="8" fill={GREEN} fillOpacity="0.16" stroke={GREEN} strokeWidth="1.25" />
        <path d="M540 172l3 3 6-6" fill="none" stroke={GREEN} strokeWidth="1.25" />
      </g>
      <Ping cx={544} cy={172} r={9} at={3.1} tone={GREEN} />
      <text {...caption} x="504" y="200" textAnchor="middle">Face unlock</text>
      <text {...mono} x="504" y="216" fontSize="8" textAnchor="middle">face-api.js</text>

      <Panel x={424} y={240} w={160} h={80} />
      <g className={CC.pop} style={cue(4.4)}>
        <rect x="440" y="268" width="14" height="10" rx="2" fill="none" stroke={AMBER} strokeWidth="1.25" />
        <path d="M443 268v-4a4 4 0 0 1 8 0v4" fill="none" stroke={AMBER} strokeWidth="1.25" />
      </g>
      <text {...label} x="464" y="268">Local vault</text>
      <text {...caption} x="464" y="284">device only</text>
      <g className={CC.pop} style={cue(4.6)}><Tag x={440} y={304} text="TOTP 30s" tone="accent" /></g>
    </CoverFrame>
  );
};

/* Two phones trading messages through a Supabase realtime bolt; emoji tray on the left.
   Timeline (10.4s): four messages, each sent on one phone, carried through the realtime bolt and landing on the other; then typing. */
const SENT = [0.3, 1.7, 3.1, 4.5];
const Aditron: CoverComponent = ({ uid, title, className }) => {
  type Msg = [string, number, number, boolean];
  const left: Msg[] = [['hey, you online?', 96, 104, false], ['yep, deploying', 88, 132, true], ['nice, ship it', 80, 160, false], ['live now', 56, 188, true]];
  const right: Msg[] = [['hey, you online?', 96, 104, true], ['yep, deploying', 88, 132, false], ['nice, ship it', 80, 160, true]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 176, 176]} loop={10.4}>
      <Phone x={72} y={40} w={176} h={280} />
      <circle cx="96" cy="82" r="8" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
      <circle cx="102" cy="88" r="2.5" fill={GREEN} />
      <Ping cx={102} cy={88} r={5} at={0.05} tone={GREEN} />
      <text {...caption} x="112" y="80" fill={WHITE}>Alice</text>
      <text {...caption} x="112" y="91" fontSize="8" fill={GREEN}>online</text>
      <path d="M88 98h144" stroke={LINE_SOFT} strokeWidth="1.25" />
      {left.map(([t, w, y, mine], i) => (
        <g key={t} className={CC.rise} style={cue(SENT[i] + (mine ? 0 : 0.9))}><Bubble x={mine ? 232 - w : 88} y={y} w={w} text={t} mine={mine} /></g>
      ))}
      <rect x="88" y="224" width="144" height="32" rx="6" fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth="1.25" />
      {[112, 144, 176, 208].map((cx, i) => (
        <g key={cx} fill="none" stroke={i ? TEXT : ACCENT} strokeWidth="1.25">
          <circle cx={cx} cy="240" r="7" />
          <circle cx={cx - 2.5} cy="238" r="0.75" fill={i ? TEXT : ACCENT} />
          <circle cx={cx + 2.5} cy="238" r="0.75" fill={i ? TEXT : ACCENT} />
          <path d={`M${cx - 3} 242q3 3 6 0`} />
        </g>
      ))}
      <rect x="88" y="264" width="144" height="24" rx="12" fill={INK} stroke={LINE} strokeWidth="1.25" />
      <text {...mono} x="100" y="279.5" fontSize="8" fill={TEXT_MUTED}>Message</text>
      <circle cx="220" cy="276" r="8" fill={ACCENT} fillOpacity="0.2" />
      <path d="M216 276h8M221 273l3 3-3 3" fill="none" stroke={ACCENT} strokeWidth="1.25" />

      <g fill="none" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="1.25" strokeDasharray="3 5">
        <path d="M248 168h56" />
        <path d="M336 168h56" />
      </g>
      {SENT.map((s, i) => <Token key={s} d={i % 2 ? 'M248 168H392' : 'M392 168H248'} at={s + 0.2} t={0.7} />)}
      <circle cx="320" cy="168" r="16" fill={NODE_FILL} stroke={ACCENT} strokeOpacity="0.7" strokeWidth="1.25" />
      <path d="M322 158l-7 11h6l-3 9 8-12h-6z" fill={ACCENT} />
      {SENT.map((s) => <Ping key={s} cx={320} cy={168} r={14} at={s + 0.55} />)}
      <text {...caption} x="320" y="208" textAnchor="middle">Realtime</text>
      <Tag x={292} y={232} text="Supabase" tone="green" />

      <Phone x={392} y={40} w={176} h={280} />
      <circle cx="416" cy="82" r="8" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
      <circle cx="422" cy="88" r="2.5" fill={GREEN} />
      <Ping cx={422} cy={88} r={5} at={0.05} tone={GREEN} />
      <text {...caption} x="432" y="80" fill={WHITE}>Bob</text>
      <text {...caption} x="432" y="91" fontSize="8" fill={GREEN}>online</text>
      <path d="M408 98h144" stroke={LINE_SOFT} strokeWidth="1.25" />
      {right.map(([t, w, y, mine], i) => (
        <g key={t} className={CC.rise} style={cue(SENT[i] + (mine ? 0 : 0.9))}><Bubble x={mine ? 552 - w : 408} y={y} w={w} text={t} mine={mine} /></g>
      ))}
      <g className={CC.rise} style={cue(SENT[3] + 0.9)}><Bubble x={408} y={188} w={56} text="live now" /></g>
      <g className={CC.fade} style={cue(6.0)}>
        <rect x="408" y="224" width="40" height="20" rx="8" fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth="1.25" />
        {[420, 428, 436].map((cx) => <circle key={cx} cx={cx} cy="234" r="2" fill={TEXT_MUTED} />)}
      </g>
      <rect x="408" y="264" width="144" height="24" rx="12" fill={INK} stroke={LINE} strokeWidth="1.25" />
      <text {...mono} x="420" y="279.5" fontSize="8" fill={WHITE} className={CC.fade} style={cue(6.4)}>on it</text>
      <circle cx="540" cy="276" r="8" fill={ACCENT} fillOpacity="0.2" />
      <path d="M536 276h8M541 273l3 3-3 3" fill="none" stroke={ACCENT} strokeWidth="1.25" />
    </CoverFrame>
  );
};

/* Storefront window: hero reel, product carousel, cart drawer; LCP gauge with web vitals.
   Timeline (10.4s): hero loads with the LCP preload, products land, two go to the cart, total and checkout, then the vitals read out. */
const Nureh: CoverComponent = ({ uid, title, className }) => {
  const cards: [string, string][] = [['Linen shirt', 'PKR 4,200'], ['Kurta set', 'PKR 6,800'], ['Denim jacket', 'PKR 5,400']];
  const vitals: [string, string][] = [['CLS', '0.00'], ['FCP', '0.9s'], ['TTFB', '120ms']];
  const shirt = 'M-14 -10l6-4a8 8 0 0 0 16 0l6 4-4 8-4-2v16h-12v-16l-4 2z';
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[248, 176, 200]} loop={10.4}>
      <defs>
        <linearGradient id={`${uid}-hero`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={ACCENT_DEEP} stopOpacity="0.5" />
          <stop offset="1" stopColor={ACCENT_DEEP} stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <Panel x={40} y={40} w={416} h={280} />
      <path d="M40 48q0-8 8-8h400q8 0 8 8v16H40z" fill="#0B1426" fillOpacity="0.04" />
      {[52, 62, 72].map((cx) => <circle key={cx} cx={cx} cy="52" r="2.5" fill={LINE} />)}
      <rect x="88" y="45" width="96" height="14" rx="7" fill={INK} stroke={LINE_SOFT} strokeWidth="1.25" />
      <text {...mono} x="136" y="55" fontSize="8" textAnchor="middle">nureh.pk</text>
      <path d="M40 64h416" stroke={LINE_SOFT} strokeWidth="1.25" />

      <text {...label} x="56" y="84" letterSpacing={2} fill={WHITE}>NUREH</text>
      {['Shop', 'Reels', 'About'].map((t, i) => <text key={t} {...caption} x={136 + i * 40} y="84">{t}</text>)}
      <g className={CC.rise} style={cue(0.2)}>
        <rect x="56" y="96" width="256" height="88" rx="6" fill={`url(#${uid}-hero)`} stroke={LINE_SOFT} strokeWidth="1.25" />
        <circle cx="184" cy="140" r="16" fill={INK} fillOpacity="0.6" stroke="#0B1426" strokeOpacity="0.6" strokeWidth="1.25" />
        <path d="M180 133l12 7-12 7z" fill={WHITE} />
        <Tag x={64} y={112} text="reel" tone="accent" />
        <text {...label} x="64" y="172" fill={WHITE}>New drop</text>
      </g>

      {cards.map(([name, price], i) => {
        const x = 56 + i * 88;
        return (
          <g key={name} className={CC.rise} style={cue(0.7 + i * 0.12)}>
            <Panel x={x} y={200} w={80} h={104} />
            <rect x={x + 8} y="208" width="64" height="48" rx="4" fill={NODE_FILL_2} />
            <path d={shirt} transform={`translate(${x + 40} 232)`} fill="#0B1426" fillOpacity="0.12" stroke={LINE} strokeWidth="1.25" />
            <text {...caption} x={x + 8} y="272" fill={WHITE}>{name}</text>
            <text {...mono} x={x + 8} y="288" fontSize="8">{price}</text>
          </g>
        );
      })}
      {[0, 1, 2].map((i) => <circle key={i} cx={176 + i * 8} cy="312" r="2" fill={i ? LINE : ACCENT} />)}
      <Focus x={56} y={200} w={80} h={104} at={1.6} t={0.6} />
      <Focus x={144} y={200} w={80} h={104} at={2.4} t={0.6} />

      <rect x="312" y="64" width="24" height="248" fill={`url(#${uid}-shade)`} />
      <rect x="336" y="64" width="112" height="248" rx="6" fill={NODE_FILL_2} stroke={LINE} strokeWidth="1.25" />
      <text {...label} x="348" y="88">Cart</text>
      <g className={CC.pop} style={cue(3.1)}>
        <circle cx="428" cy="84" r="7" fill={ACCENT} fillOpacity="0.2" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="1.25" />
        <text {...mono} x="428" y="87" fontSize="8" textAnchor="middle" fill={WHITE}>2</text>
      </g>
      {cards.slice(0, 2).map(([name, price], i) => {
        const y = 112 + i * 40;
        return (
          <g key={name} className={CC.rise} style={cue(2.1 + i * 0.8)}>
            <rect x="348" y={y - 12} width="24" height="24" rx="4" fill={NODE_FILL} stroke={LINE_SOFT} strokeWidth="1.25" />
            <text {...caption} x="380" y={y - 2} fontSize="8" fill={WHITE}>{name}</text>
            <text {...mono} x="380" y={y + 10} fontSize="8">{price}</text>
          </g>
        );
      })}
      <path d="M348 184h88" stroke={LINE_SOFT} strokeWidth="1.25" />
      <g className={CC.fade} style={cue(3.3)}>
        <text {...caption} x="348" y="204">Total</text>
        <text {...mono} x="436" y="204" textAnchor="end" fill={WHITE}>PKR 11,000</text>
      </g>
      <rect x="348" y="280" width="88" height="20" rx="6" fill={ACCENT} fillOpacity="0.16" stroke={ACCENT} strokeOpacity="0.5" strokeWidth="1.25" />
      <Focus x={348} y={280} w={88} h={20} r={6} at={3.6} t={0.7} />
      <text {...caption} x="392" y="293.5" textAnchor="middle" fill={WHITE}>Checkout</text>

      <text {...caption} x="472" y="44">Performance</text>
      <Tag x={472} y={72} text="React" />
      <Tag x={520} y={72} text="Vite" />
      <g className={CC.pop} style={cue(0.5)}><Tag x={472} y={96} text="LCP preload" tone="accent" /></g>
      <path d="M488 192A48 48 0 0 1 584 192" fill="none" stroke={LINE} strokeWidth="1.25" />
      <path d="M496 192A40 40 0 0 1 576 192" fill="none" stroke={LINE_SOFT} strokeWidth="1.25" />
      <path d="M488 192A48 48 0 0 1 512 150.4L516 157.4A40 40 0 0 0 496 192z" fill={GREEN} fillOpacity="0.25" />
      <path d="M500.6 156.6L497.8 153.8M536 142v-4M571.4 156.6l2.8-2.8" stroke={LINE} strokeWidth="1.25" />
      <path d="M536 192L504.8 174" stroke={ACCENT} strokeWidth="1.25" strokeLinecap="round" pathLength={1} className={CC.draw} style={cue(4.4, 0.6)} />
      <circle cx="536" cy="192" r="3" fill={ACCENT} />
      <g className={CC.pop} style={cue(5.0)}>
        <circle cx="592" cy="152" r="8" fill={GREEN} fillOpacity="0.16" stroke={GREEN} strokeWidth="1.25" />
        <path d="M588 152l3 3 6-6" fill="none" stroke={GREEN} strokeWidth="1.25" />
      </g>
      <text {...mono} x="536" y="216" textAnchor="middle">LCP</text>
      <text {...label} x="536" y="236" fontSize="14" textAnchor="middle" fill={WHITE} className={CC.pop} style={cue(4.9)}>1.4s</text>

      <Panel x={472} y={248} w={128} h={72} />
      {vitals.map(([k, v], i) => {
        const y = 268 + i * 20;
        return (
          <g key={k} className={CC.rise} style={cue(5.2 + i * 0.12)}>
            <circle cx="484" cy={y - 3} r="2.5" fill={GREEN} />
            <text {...mono} x="496" y={y}>{k}</text>
            <text {...mono} x="588" y={y} textAnchor="end" fill={WHITE}>{v}</text>
          </g>
        );
      })}
    </CoverFrame>
  );
};

/* Breaking ticker, markdown editor with toolbar and admin lock, live article preview.
   Timeline (9.6s): admin writes markdown line by line, the live preview renders each part just after, SEO tag, then the breaking ticker runs. */
const Federals: CoverComponent = ({ uid, title, className }) => {
  const tools = ['B', 'I', 'H1', '</>'];
  const strip = [[120, 64], [192, 40], [240, 88], [336, 56], [400, 72], [480, 40]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 200, 200]} loop={9.6}>
      <rect x="40" y="40" width="560" height="24" rx="4" fill={ROSE} fillOpacity="0.08" stroke={ROSE} strokeOpacity="0.35" strokeWidth="1.25" />
      <g className={CC.pop} style={cue(3.0)}><Tag x={48} y={52} text="Breaking" tone="rose" /></g>
      <g className={CC.fade} style={cue(3.3)} fill="#0B1426" fillOpacity="0.16">
        {strip.map(([x, w]) => <rect key={x} x={x} y="48" width={w} height="8" rx="4" />)}
      </g>
      <Sweep uid={uid} x={40} y={40} w={560} h={24} at={3.1} t={1.2} band={80} />
      <circle cx="584" cy="52" r="3" fill={ROSE} />
      <Ping cx={584} cy={52} r={6} at={4.2} tone={ROSE} />

      <Panel x={40} y={80} w={272} h={240} />
      {tools.map((t, i) => (
        <g key={t}>
          <rect x={52 + i * 24} y="88" width="20" height="16" rx="3" fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth="1.25" />
          <text {...mono} x={62 + i * 24} y="99.5" fontSize="8" textAnchor="middle" fill={WHITE}>{t}</text>
        </g>
      ))}
      <Tag x={152} y={96} text="Markdown" />
      <g className={CC.pop} style={cue(0.1)}>
        <rect x="248" y="95" width="10" height="7" rx="1.5" fill="none" stroke={AMBER} strokeWidth="1.25" />
        <path d="M250 95v-3a3 3 0 0 1 6 0v3" fill="none" stroke={AMBER} strokeWidth="1.25" />
        <Tag x={264} y={96} text="admin" tone="amber" />
      </g>
      <path d="M52 112h248" stroke={LINE_SOFT} strokeWidth="1.25" />
      <text {...mono} x="52" y="132" fill={WHITE} className={CC.fade} style={cue(0.3)}># Budget passes</text>
      <text {...mono} x="52" y="148" fill={ACCENT} className={CC.fade} style={cue(0.55)}>## Senate vote</text>
      <g className={CC.grow} style={cue(0.8, 0.7)}><Lines x={52} y={160} widths={[200, 232, 176]} /></g>
      <text {...mono} x="52" y="208" fill={GREEN} className={CC.fade} style={cue(1.2)}>![chart](cover.jpg)</text>
      <g className={CC.grow} style={cue(1.4, 0.6)}><Lines x={52} y={220} widths={[216, 144]} /></g>
      <text {...mono} x="52" y="256" className={CC.fade} style={cue(1.75)}>&gt; Sources: 3</text>
      <rect x="120" y="248" width="1.5" height="10" fill={ACCENT} className={CC.fade} style={cue(2.0, 0.3)} />
      <path d="M52 288h248" stroke={LINE_SOFT} strokeWidth="1.25" />
      <text {...mono} x="52" y="308" fontSize="8">draft</text>
      <g className={CC.pop} style={cue(2.6)}><Tag x={248} y={304} text="SEO 92" tone="green" /></g>

      <Panel x={328} y={80} w={272} h={240} />
      <text {...caption} x="340" y="100">Preview</text>
      <g className={CC.pop} style={cue(0.4)}><Tag x={552} y={96} text="live" tone="green" /></g>
      <path d="M340 112h248" stroke={LINE_SOFT} strokeWidth="1.25" />
      <text {...label} x="340" y="132" fontSize="12" fill={WHITE} className={CC.rise} style={cue(0.6)}>Budget passes</text>
      <text {...caption} x="340" y="148" fontSize="8" className={CC.fade} style={cue(0.85)}>Politics · 2 min</text>
      <g className={CC.fade} style={cue(1.5)}>
        <rect x="340" y="160" width="248" height="64" rx="4" fill={NODE_FILL_2} />
        <circle cx="556" cy="176" r="6" fill="#0B1426" fillOpacity="0.2" />
        <path d="M348 216l40-32 24 20 20-16 56 28z" fill="#0B1426" fillOpacity="0.1" />
      </g>
      <g className={CC.grow} style={cue(1.8, 0.8)}><Lines x={340} y={236} widths={[248, 216, 232, 160]} /></g>
      <g className={CC.pop} style={cue(2.2)}><Tag x={340} y={304} text="Politics" tone="accent" /></g>
      <g className={CC.pop} style={cue(2.32)}><Tag x={408} y={304} text="Economy" /></g>
      <text {...mono} x="588" y="308" fontSize="8" textAnchor="end">RLS · Supabase</text>
    </CoverFrame>
  );
};

export const PRODUCT_COVERS: Record<string, CoverComponent> = {
  adicorp: AdiCorp,
  adinox: AdiNox,
};
