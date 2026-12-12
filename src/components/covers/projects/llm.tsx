'use client';
import {
  ACCENT, AMBER, CC, CoverFrame, Edge, Focus, GREEN, LINE, LINE_SOFT, NODE_FILL, NODE_FILL_2, Panel, Ping, ROSE, Sweep, TEXT, TEXT_MUTED, Tag, Token,
  caption, cue, label, mono, type CoverComponent,
} from '../shared';

const WHITE = '#0B1426';
const INK = '#FFFFFF';

function Bar({ x, y, w, h = 4, fill = '#0B1426', o = 0.18 }: { x: number; y: number; w: number; h?: number; fill?: string; o?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={fill} fillOpacity={o} />;
}

function Doc({ x, y, w, h, f = 12 }: { x: number; y: number; w: number; h: number; f?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={NODE_FILL} stroke={LINE} strokeWidth={1.25} strokeLinejoin="round">
      <path d={`M0 0h${w - f}l${f} ${f}v${h - f}H0z`} />
      <path d={`M${w - f} 0v${f}h${f}`} fill="none" />
    </g>
  );
}

function Check({ x, y, tone = GREEN }: { x: number; y: number; tone?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={6} fill={tone} fillOpacity={0.14} stroke={tone} strokeOpacity={0.6} strokeWidth={1.25} />
      <path d={`M${x - 3} ${y}l2 2.5 4.5-5`} fill="none" stroke={tone} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Cylinder({ cx, top, w = 64, h = 40 }: { cx: number; top: number; w?: number; h?: number }) {
  const rx = w / 2;
  return (
    <g fill={NODE_FILL} stroke={ACCENT} strokeOpacity={0.5} strokeWidth={1.25}>
      <path d={`M${cx - rx} ${top}v${h}q${rx} 12 ${w} 0V${top}`} />
      <ellipse cx={cx} cy={top} rx={rx} ry={6} />
    </g>
  );
}

const star = (cx: number, cy: number, r: number) => {
  const k = r * 0.2;
  return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
};

// Docs -> chunker -> embeddings -> pgvector; query from the right; hybrid hits -> reranker -> LLM -> cited answer.
// Timeline (12.8s): ingest docs, chunk, embed, store; query arrives, hybrid search, top-3 hits, rerank, LLM, answer, citations, eval.
const EnterpriseRag: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[352, 176, 208]} loop={12.8}>
    <text {...caption} x={40} y={44}>Ingest</text>
    <text {...caption} x={600} y={44} textAnchor="end">Grounded answers</text>

    {[0, 1, 2].map((i) => <g key={i} className={CC.rise} style={cue(i * 0.08)}><Doc x={48 + i * 8} y={76 + i * 8} w={40} h={56} f={10} /></g>)}
    <path d="M72 108h20M72 116h16M72 124h22M72 132h12" stroke={LINE_SOFT} strokeWidth={2} className={CC.fade} style={cue(0.24)} />
    <Edge d="M108 112h24" uid={uid} />
    <Token d="M108 112h24" at={0.4} t={0.4} />

    <Panel x={136} y={88} w={64} h={48} />
    <Focus x={136} y={88} w={64} h={48} at={0.7} t={0.6} />
    {[40, 28, 40].map((w, i) => <g key={i} className={CC.grow} style={cue(0.8 + i * 0.08, 0.6)}><Bar x={148} y={100 + i * 10} w={w} o={0.22} /></g>)}
    <text {...caption} x={168} y={156} textAnchor="middle">Chunker</text>
    <Edge d="M200 112h20" uid={uid} />
    <Token d="M200 112h20" at={1.3} t={0.4} />

    <Panel x={224} y={88} w={80} h={48} />
    <Focus x={224} y={88} w={80} h={48} at={1.6} t={0.6} />
    {[0, 1, 2].map((r) => (
      <g key={r} className={CC.fade} style={cue(1.7 + r * 0.1, 0.4)}>
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <circle key={`${r}-${c}`} cx={239 + c * 10} cy={100 + r * 12} r={2} fill={ACCENT} fillOpacity={0.3 + ((r * 2 + c) % 4) * 0.2} />
        ))}
      </g>
    ))}
    <text {...caption} x={264} y={156} textAnchor="middle">Embeddings</text>
    <Edge d="M304 112h20" uid={uid} />
    <Token d="M304 112h20" at={2.2} t={0.4} />

    <Cylinder cx={360} top={92} />
    <Ping cx={360} cy={112} r={10} at={2.6} />
    <text {...caption} x={360} y={156} textAnchor="middle">pgvector</text>

    <g className={CC.rise} style={cue(2.9)}>
      <Panel x={520} y={96} w={80} h={32} stroke={ACCENT} strokeOpacity={0.5} />
      <text {...label} x={560} y={116} textAnchor="middle">Query</text>
    </g>
    <Edge d="M520 112H400" uid={uid} dashed />
    <Token d="M520 112H400" at={3.3} t={0.8} />
    <text {...caption} x={460} y={132} textAnchor="middle" fontSize={8} className={CC.fade} style={cue(3.3)}>hybrid search</text>
    <Ping cx={360} cy={112} r={10} at={4.1} />

    <text {...caption} x={560} y={150} textAnchor="middle" fontSize={8}>eval harness</text>
    <path d="M536 184a24 24 0 0 1 48 0" fill="none" stroke={LINE} strokeWidth={1.25} />
    <path d="M536 184A24 24 0 0 1 577 167" fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" pathLength={1} className={CC.draw} style={cue(9.0, 0.8)} />
    <g className={CC.pop} style={cue(9.6)}>
      <circle cx={577} cy={167} r={2.5} fill={ACCENT} />
      <text {...mono} x={560} y={182} textAnchor="middle" fontSize={8} fill={WHITE}>0.91</text>
    </g>

    <Edge d="M360 146v30H112v12" uid={uid} dashed />
    <Token d="M360 146v30H112v12" at={4.2} t={1} />

    <Panel x={48} y={192} w={128} h={96} />
    {[80, 60, 44].map((w, i) => (
      <g key={w}>
        <text {...mono} x={60} y={219 + i * 28} fontSize={8} fill={TEXT_MUTED}>0{i + 1}</text>
        <rect x={80} y={213 + i * 28} width={w} height={6} rx={3} fill={ACCENT} fillOpacity={0.85 - i * 0.25} className={CC.grow} style={cue(5.2 + i * 0.1, 0.6)} />
      </g>
    ))}
    <text {...caption} x={112} y={308} textAnchor="middle" fontSize={8}>top-3 chunks</text>
    <Edge d="M176 240h20" uid={uid} />
    <Token d="M176 240h20" at={5.8} t={0.35} />

    <Panel x={200} y={216} w={72} h={48} />
    <Focus x={200} y={216} w={72} h={48} at={6.1} t={0.7} />
    <text {...label} x={236} y={244} textAnchor="middle">Reranker</text>
    <text {...caption} x={236} y={284} textAnchor="middle" fontSize={8}>cross-encoder</text>
    <Edge d="M272 240h20" uid={uid} />
    <Token d="M272 240h20" at={6.7} t={0.35} />

    <Panel x={296} y={216} w={64} h={48} stroke={ACCENT} strokeOpacity={0.5} />
    <Focus x={296} y={216} w={64} h={48} at={7.0} t={0.7} />
    <text {...label} x={328} y={244} textAnchor="middle">LLM</text>
    <Edge d="M360 240h20" uid={uid} />
    <Token d="M360 240h20" at={7.6} t={0.35} />

    <Panel x={384} y={192} w={216} h={112} />
    <text {...caption} x={396} y={212} fill={TEXT}>Answer</text>
    {[176, 128, 184, 104].map((w, i) => <g key={i} className={CC.grow} style={cue(7.9 + i * 0.1, 0.7)}><Bar x={396} y={222 + i * 12} w={w} o={0.22} /></g>)}
    <text {...mono} x={532} y={241} fontSize={8} fill={ACCENT} className={CC.pop} style={cue(8.5)}>[1]</text>
    <text {...mono} x={508} y={265} fontSize={8} fill={ACCENT} className={CC.pop} style={cue(8.62)}>[2]</text>
    <path d="M396 276h192" stroke={LINE_SOFT} />
    <g className={CC.fade} style={cue(8.8)}>
      <text {...mono} x={396} y={293} fontSize={8} fill={TEXT_MUTED}>[1] policy.pdf</text>
      <text {...mono} x={496} y={293} fontSize={8} fill={TEXT_MUTED}>[2] handbook.md</text>
    </g>
  </CoverFrame>
);

// Agent with a plan -> guardrail -> MCP server exposing typed tools -> internal API / Postgres; audit strip below.
// Timeline (11.2s): plan appears; call 1 passes the guardrail, db.query hits Postgres, rows return, step checked, logged;
// call 2 does the same through crm.get and the internal API; call 3 (report.run) is held for confirmation.
const AGENT_DONE = [3.85, 6.9];
const AgenticMcp: CoverComponent = ({ uid, title, className }) => {
  const steps: [string, boolean][] = [['query db', true], ['fetch crm', true], ['run report', false]];
  const tools: [string, string][] = [['db.query', '→ rows'], ['crm.get', '→ json'], ['report.run', '→ pdf']];
  const log: [string, string][] = [['db.query · ok', GREEN], ['crm.get · ok', GREEN], ['report.run · confirm', AMBER]];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 160, 208]} loop={11.2}>
      <text {...caption} x={40} y={44}>Agent loop</text>
      <text {...caption} x={600} y={44} textAnchor="end">Internal systems</text>

      <Panel x={40} y={96} w={128} h={128} />
      <circle cx={56} cy={116} r={3} fill={GREEN} />
      <Ping cx={56} cy={116} r={5} at={0.1} tone={GREEN} />
      <text {...label} x={66} y={120}>Agent</text>
      <text {...caption} x={156} y={120} textAnchor="end" fontSize={8}>plan</text>
      <path d="M52 132h104" stroke={LINE_SOFT} />
      {steps.map(([s, done], i) => {
        const y = 152 + i * 24;
        return (
          <g key={s}>
            {done
              ? <g className={CC.pop} style={cue(AGENT_DONE[i])}><Check x={58} y={y - 3} /></g>
              : <circle cx={58} cy={y - 3} r={6} fill="none" stroke={ACCENT} strokeOpacity={0.7} strokeWidth={1.25} strokeDasharray="2 3" className={CC.fade} style={cue(0.3 + i * 0.12)} />}
            <text {...mono} x={72} y={y} fill={done ? TEXT : TEXT_MUTED} className={CC.rise} style={cue(0.3 + i * 0.12)}>{s}</text>
          </g>
        );
      })}

      <Focus x={48} y={187} w={112} h={20} r={6} at={7.8} t={1} tone={AMBER} />
      <Edge d="M168 160h16" dashed />
      {[1.0, 4.3, 7.3].map((s) => <Token key={s} d="M168 160h16" at={s} t={0.3} />)}
      <path d="M204 146l10 4v9q0 10-10 15q-10-5-10-15v-9z" fill={NODE_FILL_2} stroke={GREEN} strokeOpacity={0.8} strokeWidth={1.25} strokeLinejoin="round" />
      <path d="M199 160l4 4 6-7" fill="none" stroke={GREEN} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
      <text {...caption} x={204} y={190} textAnchor="middle" fontSize={8}>guardrail</text>
      <Ping cx={204} cy={160} r={10} at={1.3} tone={GREEN} />
      <Ping cx={204} cy={160} r={10} at={4.6} tone={GREEN} />
      <Ping cx={204} cy={160} r={10} at={7.6} tone={AMBER} />
      <Edge d="M220 160h16" uid={uid} />
      {[1.4, 4.7].map((s) => <Token key={s} d="M220 160h16" at={s} t={0.3} />)}
      {[3.45, 6.5].map((s) => <Token key={s} d="M236 160H168" at={s} t={0.4} tone={GREEN} />)}

      <Panel x={240} y={80} w={160} h={160} stroke={ACCENT} strokeOpacity={0.5} />
      <text {...caption} x={256} y={100} fill={TEXT}>MCP server</text>
      <Tag x={344} y={97} text="typed" tone="green" />
      <path d="M252 112h136" stroke={LINE_SOFT} />
      <Focus x={250} y={126} w={124} h={20} r={6} at={1.7} t={0.7} />
      <Focus x={250} y={158} w={124} h={20} r={6} at={5.0} t={0.7} />
      {tools.map(([t, out], i) => (
        <g key={t}>
          <Tag x={256} y={136 + i * 32} text={t} tone="accent" />
          <text {...mono} x={336} y={139 + i * 32} fontSize={8} fill={TEXT_MUTED}>{out}</text>
        </g>
      ))}

      <Edge d="M400 136h80" uid={uid} dashed />
      <Edge d="M400 200h104" uid={uid} dashed />
      <Token d="M400 200h104" at={2.1} t={0.6} />
      <Token d="M504 200H400" at={2.85} t={0.6} tone={GREEN} />
      <Token d="M400 136h80" at={5.4} t={0.5} />
      <Token d="M480 136H400" at={6.0} t={0.5} tone={GREEN} />
      <Panel x={488} y={112} w={112} h={48} />
      <text {...label} x={544} y={140} textAnchor="middle">Internal API</text>
      <Ping cx={544} cy={136} r={10} at={5.9} />
      <Cylinder cx={544} top={192} />
      <Ping cx={544} cy={212} r={10} at={2.7} />
      <text {...caption} x={544} y={254} textAnchor="middle">Postgres</text>

      <Panel x={40} y={272} w={560} h={40} />
      <Tag x={52} y={292} text="audit log" />
      {log.map(([t, tone], i) => (
        <g key={t} className={CC.rise} style={cue([3.95, 7.0, 7.9][i])}>
          <circle cx={144 + i * 152} cy={292} r={2.5} fill={tone} />
          <text {...mono} x={152 + i * 152} y={295} fontSize={8}>{t}</text>
        </g>
      ))}
    </CoverFrame>
  );
};

// Résumé page -> parsed record (name, skills, experience) -> ranked candidates with growing score bars; MFA badge.
// Timeline (10.4s): résumé lands, parse scan, fields fill the record, scores rank against the role, MFA badge settles.
const AdiGaze: CoverComponent = ({ uid, title, className }) => {
  const rows: [number, number, string][] = [[128, 48, '92'], [104, 40, '81'], [72, 56, '64']];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 168, 208]} loop={10.4}>
      <text {...caption} x={40} y={44}>Résumé</text>
      <text {...caption} x={224} y={44}>Structured record</text>
      <text {...caption} x={600} y={44} textAnchor="end">Ranked</text>

      <g className={CC.rise} style={cue(0)}><Doc x={48} y={64} w={136} h={192} f={16} /></g>
      <g className={CC.fade} style={cue(0.3, 0.5)}>
        <Bar x={64} y={84} w={64} h={6} o={0.4} />
        <Bar x={64} y={96} w={48} h={3} />
      </g>
      <g className={CC.fade} style={cue(0.42, 0.5)}>
        <Bar x={64} y={120} w={104} />
        <Bar x={64} y={130} w={96} />
        <Bar x={64} y={140} w={72} />
      </g>
      <g className={CC.fade} style={cue(0.54, 0.5)}>
        <Bar x={64} y={160} w={40} h={5} fill={ACCENT} o={0.6} />
        <Bar x={64} y={172} w={104} />
        <Bar x={64} y={182} w={88} />
        <Bar x={64} y={192} w={96} />
      </g>
      <g className={CC.fade} style={cue(0.66, 0.5)}>
        <Bar x={64} y={212} w={40} h={5} fill={ACCENT} o={0.6} />
        <Bar x={64} y={224} w={72} />
        <Bar x={64} y={234} w={100} />
      </g>
      <Sweep uid={uid} x={48} y={64} w={136} h={192} at={1.2} t={1.1} vertical />
      <text {...caption} x={116} y={280} textAnchor="middle" fontSize={8}>PDF · DOCX</text>
      <Edge d="M188 160h28" uid={uid} dashed />
      <Token d="M188 160h28" at={2.3} t={0.4} />

      <Panel x={224} y={64} w={160} h={192} />
      <g className={CC.rise} style={cue(2.75)}>
        <text {...caption} x={236} y={84} fontSize={8}>name</text>
        <Bar x={236} y={92} w={96} h={6} o={0.35} />
      </g>
      <text {...caption} x={236} y={120} fontSize={8} className={CC.fade} style={cue(2.95)}>skills</text>
      <g className={CC.pop} style={cue(3.05)}><Tag x={236} y={136} text="React" tone="accent" /></g>
      <g className={CC.pop} style={cue(3.15)}><Tag x={284} y={136} text="SQL" tone="accent" /></g>
      <g className={CC.pop} style={cue(3.25)}><Tag x={320} y={136} text="Python" tone="accent" /></g>
      <text {...caption} x={236} y={168} fontSize={8} className={CC.fade} style={cue(3.4)}>experience</text>
      <g className={CC.rise} style={cue(3.5)}>
        <Bar x={236} y={178} w={72} h={5} o={0.35} />
        <text {...mono} x={372} y={184} fontSize={8} textAnchor="end" fill={TEXT_MUTED}>2022 to 24</text>
        <Bar x={236} y={190} w={112} h={3} />
      </g>
      <g className={CC.rise} style={cue(3.65)}>
        <Bar x={236} y={206} w={56} h={5} o={0.35} />
        <text {...mono} x={372} y={212} fontSize={8} textAnchor="end" fill={TEXT_MUTED}>2019 to 22</text>
        <Bar x={236} y={218} w={96} h={3} />
      </g>
      <text {...caption} x={304} y={280} textAnchor="middle" fontSize={8} className={CC.fade} style={cue(2.6)}>edge functions</text>
      <Edge d="M388 160h28" uid={uid} />
      <Token d="M388 160h28" at={4.3} t={0.4} />

      <Panel x={424} y={64} w={176} h={192} />
      <text {...caption} x={436} y={84} fill={TEXT}>Match score</text>
      <text {...caption} x={588} y={84} textAnchor="end" fontSize={8}>vs. role</text>
      <path d="M436 96h152" stroke={LINE_SOFT} />
      {rows.map(([w, name, score], i) => {
        const y = 120 + i * 40;
        return (
          <g key={score}>
            <g className={CC.rise} style={cue(4.7 + i * 0.12)}>
              <text {...mono} x={436} y={y + 3} fontSize={8} fill={TEXT_MUTED}>0{i + 1}</text>
              <Bar x={456} y={y - 3} w={name} h={6} o={i ? 0.22 : 0.4} />
            </g>
            <rect x={456} y={y + 8} width={w} height={6} rx={3} fill={ACCENT} fillOpacity={0.9 - i * 0.2} className={CC.grow} style={cue(4.9 + i * 0.16)} />
            <text {...mono} x={588} y={y + 3} textAnchor="end" fill={i ? TEXT : WHITE} className={CC.pop} style={cue(5.6 + i * 0.12)}>{score}</text>
          </g>
        );
      })}
      <g className={CC.pop} style={cue(6.5)}>
        <rect x={490} y={282} width={12} height={9} rx={2} fill="none" stroke={GREEN} strokeWidth={1.25} />
        <path d="M492 282v-3a4 4 0 0 1 8 0v3" fill="none" stroke={GREEN} strokeWidth={1.25} />
        <Tag x={510} y={286} text="MFA" tone="green" />
      </g>
    </CoverFrame>
  );
};

// Chat window: user bubble with PDF + code attachments, markdown reply with a blinking cursor; voice waveform and dev-mode toggle.
// Timeline (9.6s): voice input, user message lands with its attachments, the assistant works, the markdown reply streams in, controls settle.
const AdiGon: CoverComponent = ({ uid, title, className }) => {
  const wave = [6, 12, 20, 10, 26, 16, 8, 22, 14, 6, 18, 10];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[224, 184, 208]} loop={9.6}>
      <text {...caption} x={40} y={44}>Assistant</text>
      <text {...caption} x={600} y={44} textAnchor="end">Controls</text>

      <Panel x={48} y={56} w={352} h={256} />
      <path d="M48 64q0-8 8-8h336q8 0 8 8v16H48z" fill={ACCENT} fillOpacity={0.1} />
      <circle cx={64} cy={68} r={3} fill={GREEN} />
      <text {...caption} x={74} y={71.5} fill={TEXT}>AdiGon</text>
      <text {...caption} x={388} y={71.5} textAnchor="end" fontSize={8}>Gemini</text>
      <Focus x={48} y={56} w={352} h={24} at={2.2} t={0.8} />
      <Ping cx={64} cy={68} r={5} at={2.3} tone={GREEN} />

      <rect x={192} y={96} width={192} height={64} rx={10} fill={ACCENT} fillOpacity={0.14} stroke={ACCENT} strokeOpacity={0.35} strokeWidth={1.25} className={CC.rise} style={cue(1.3)} />
      <g className={CC.pop} style={cue(1.55)}>
        <rect x={204} y={108} width={84} height={20} rx={4} fill={NODE_FILL} stroke={LINE} strokeWidth={1.25} />
        <path d="M212 112h6l3 3v9h-9z" fill="none" stroke={ROSE} strokeWidth={1.25} strokeLinejoin="round" />
        <text {...mono} x={228} y={121.5} fontSize={8}>spec.pdf</text>
      </g>
      <g className={CC.pop} style={cue(1.67)}>
        <rect x={296} y={108} width={76} height={20} rx={4} fill={NODE_FILL} stroke={LINE} strokeWidth={1.25} />
        <path d="M307 114l-3 4 3 4M315 114l3 4-3 4" fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
        <text {...mono} x={324} y={121.5} fontSize={8}>app.tsx</text>
      </g>
      <g className={CC.fade} style={cue(1.8)}>
        <Bar x={204} y={140} w={144} o={0.22} />
        <Bar x={204} y={150} w={80} o={0.22} />
      </g>

      <rect x={64} y={176} width={248} height={96} rx={10} fill={NODE_FILL_2} stroke={LINE} strokeWidth={1.25} className={CC.rise} style={cue(2.6)} />
      <g className={CC.grow} style={cue(2.85, 0.6)}><Bar x={76} y={188} w={88} h={6} o={0.35} /></g>
      <rect x={76} y={202} width={224} height={28} rx={4} fill={INK} stroke={LINE_SOFT} strokeWidth={1.25} className={CC.fade} style={cue(3.0)} />
      <g className={CC.grow} style={cue(3.15, 0.6)}>
        <Bar x={84} y={209} w={56} h={3} fill={ACCENT} o={0.6} />
        <Bar x={148} y={209} w={96} h={3} />
      </g>
      <g className={CC.grow} style={cue(3.3, 0.6)}>
        <Bar x={84} y={219} w={40} h={3} />
        <Bar x={132} y={219} w={72} h={3} fill={ACCENT} o={0.45} />
      </g>
      <g className={CC.grow} style={cue(3.5, 0.6)}>
        <circle cx={82} cy={244} r={1.5} fill={TEXT_MUTED} />
        <Bar x={90} y={242} w={160} o={0.22} />
      </g>
      <g className={CC.grow} style={cue(3.7, 0.6)}>
        <circle cx={82} cy={256} r={1.5} fill={TEXT_MUTED} />
        <Bar x={90} y={254} w={112} o={0.22} />
      </g>
      <rect x={206} y={250} width={1.5} height={11} fill={ACCENT} className={CC.fade} style={cue(4.1, 0.3)} />

      <rect x={64} y={284} width={320} height={20} rx={10} fill={INK} stroke={LINE_SOFT} strokeWidth={1.25} />
      <text {...caption} x={76} y={297.5} fontSize={8}>Message AdiGon…</text>
      <rect x={365} y={288} width={6} height={9} rx={3} fill="none" stroke={TEXT_MUTED} strokeWidth={1.25} />
      <path d="M362 294a6 6 0 0 0 12 0" fill="none" stroke={TEXT_MUTED} strokeWidth={1.25} />

      <text {...caption} x={432} y={80}>Voice input</text>
      <Panel x={432} y={88} w={168} h={64} />
      <rect x={448} y={106} width={10} height={18} rx={5} fill={ACCENT} fillOpacity={0.25} stroke={ACCENT} strokeWidth={1.25} />
      <path d="M444 118a9 9 0 0 0 18 0M453 127v5" fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" />
      <Ping cx={453} cy={115} r={10} at={0.1} />
      {wave.map((h, i) => <rect key={i} x={480 + i * 9} y={120 - h / 2} width={4} height={h} rx={2} fill={ACCENT} fillOpacity={0.85} className={CC.growY} style={{ ...cue(0.2 + i * 0.05, 0.5), transformOrigin: 'center' }} />)}

      <Panel x={432} y={176} w={168} h={40} />
      <text {...label} x={448} y={200}>Developer mode</text>
      <rect x={548} y={188} width={36} height={16} rx={8} fill={GREEN} fillOpacity={0.25} stroke={GREEN} strokeOpacity={0.6} strokeWidth={1.25} />
      <circle cx={575} cy={196} r={5.5} fill={GREEN} />
      <Ping cx={575} cy={196} r={7} at={5.0} tone={GREEN} />

      <text {...caption} x={432} y={248}>Accepts</text>
      <g className={CC.pop} style={cue(4.5)}><Tag x={432} y={268} text="PDF" tone="rose" /></g>
      <g className={CC.pop} style={cue(4.62)}><Tag x={472} y={268} text="Code" tone="accent" /></g>
      <g className={CC.pop} style={cue(4.74)}><Tag x={516} y={268} text="Markdown" /></g>
    </CoverFrame>
  );
};

// Keyword table with volume bars, you-vs-rivals chart, article skeleton filling in, SEO score dial with audit checks.
// Timeline (10.4s): keyword research, competitor bars, the article generates section by section, the SEO dial fills, audit checks tick.
const AdiHunt: CoverComponent = ({ uid, title, className }) => {
  const kw: [number, number, string][] = [[64, 88, '12k'], [48, 64, '8.4k'], [80, 48, '5.1k'], [40, 32, '2.3k']];
  const you = [36, 24, 44, 32];
  const rivals = [20, 32, 16, 26];
  const para = [[168, 160, 128], [168, 152, 160], [168, 136, 96]];
  const audits = ['Readability', 'Meta tags', 'Backlinks', 'Headings'];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[304, 176, 208]} loop={10.4}>
      <text {...caption} x={40} y={44}>Research</text>
      <text {...caption} x={296} y={44}>Generate</text>
      <text {...caption} x={600} y={44} textAnchor="end">Audit</text>

      <Panel x={40} y={64} w={232} h={136} />
      <text {...caption} x={52} y={84} fontSize={8}>Keyword</text>
      <text {...caption} x={260} y={84} fontSize={8} textAnchor="end">Volume</text>
      <path d="M52 92h208" stroke={LINE_SOFT} />
      {kw.map(([k, v, n], i) => {
        const y = 108 + i * 24;
        return (
          <g key={n}>
            <g className={CC.rise} style={cue(0.1 + i * 0.1)}>
              <Bar x={52} y={y - 2} w={k} o={0.22} />
              <text {...mono} x={260} y={y + 3} fontSize={8} textAnchor="end">{n}</text>
            </g>
            <rect x={136} y={y - 3} width={v} height={6} rx={3} fill={ACCENT} fillOpacity={0.85 - i * 0.18} className={CC.grow} style={cue(0.3 + i * 0.1, 0.8)} />
          </g>
        );
      })}

      <Panel x={40} y={224} w={232} h={88} />
      <text {...caption} x={52} y={244} fontSize={8}>Competitors</text>
      <rect x={196} y={237} width={6} height={6} rx={1.5} fill={ACCENT} />
      <text {...caption} x={206} y={244} fontSize={8}>you</text>
      <rect x={228} y={237} width={6} height={6} rx={1.5} fill="#0B1426" fillOpacity={0.25} />
      <text {...caption} x={238} y={244} fontSize={8}>rivals</text>
      <path d="M52 300h208" stroke={LINE_SOFT} />
      {you.map((h, i) => (
        <g key={i}>
          <rect x={64 + i * 52} y={300 - h} width={12} height={h} rx={2} fill={ACCENT} fillOpacity={0.85} className={CC.growY} style={cue(1.4 + i * 0.1, 0.7)} />
          <rect x={80 + i * 52} y={300 - rivals[i]} width={12} height={rivals[i]} rx={2} fill="#0B1426" fillOpacity={0.18} className={CC.growY} style={cue(1.45 + i * 0.1, 0.7)} />
        </g>
      ))}

      <Panel x={296} y={64} w={200} h={248} />
      <g className={CC.rise} style={cue(2.5)}>
        <Bar x={312} y={84} w={128} h={8} o={0.4} />
        <Bar x={312} y={100} w={64} h={3} />
      </g>
      <Sweep uid={uid} x={296} y={64} w={200} h={248} at={2.6} t={2.4} vertical />
      {para.map((ws, g) => (
        <g key={g}>
          {g > 0 && <g className={CC.grow} style={cue(2.8 + g * 0.8, 0.6)}><Bar x={312} y={104 + g * 56} w={72 + g * 16} h={5} fill={ACCENT} o={0.6} /></g>}
          {ws.map((w, i) => <g key={i} className={CC.grow} style={cue(2.92 + g * 0.8 + i * 0.1, 0.6)}><Bar x={312} y={120 + g * 56 + i * 10} w={w} o={0.22} /></g>)}
        </g>
      ))}
      <g className={CC.pop} style={cue(2.5)}><Tag x={312} y={292} text="generating" tone="accent" /></g>

      <circle cx={560} cy={120} r={32} fill="none" stroke={LINE} strokeWidth={1.25} />
      {/* 87% arc: dash pattern 0.87 of a unit path; the inline style keeps it over the draw class's full-length dash. */}
      <circle cx={560} cy={120} r={32} fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" transform="rotate(-90 560 120)" pathLength={1} className={CC.draw} style={{ ...cue(5.4, 1), strokeDasharray: '0.87 1.13' }} />
      <circle cx={537} cy={98} r={3} fill={ACCENT} className={CC.pop} style={cue(6.3)} />
      <text {...label} x={560} y={126} textAnchor="middle" fontSize={18} fill={WHITE} className={CC.pop} style={cue(6.4)}>87</text>
      <text {...caption} x={560} y={172} textAnchor="middle">SEO score</text>
      {audits.map((a, i) => (
        <g key={a} className={CC.rise} style={cue(6.7 + i * 0.12)}>
          <Check x={536} y={197 + i * 24} />
          <text {...caption} x={548} y={200 + i * 24}>{a}</text>
        </g>
      ))}
    </CoverFrame>
  );
};

// Template picker -> résumé page with an AI-refined paragraph (sparkle) -> suggestion card and export button.
// Timeline (10.4s): templates, Classic picked, résumé builds, AI refine scans the paragraph, suggestion card, accept, export.
const AdiFy: CoverComponent = ({ uid, title, className }) => (
  <CoverFrame uid={uid} title={title} className={className} glow={[288, 184, 216]} loop={10.4}>
    <text {...caption} x={40} y={44}>Templates</text>
    <text {...caption} x={600} y={44} textAnchor="end">Refine · export</text>

    <g className={CC.rise} style={cue(0)}>
      <Panel x={48} y={64} w={88} h={56} r={6} />
      <rect x={56} y={72} width={24} height={40} rx={2} fill="#0B1426" fillOpacity={0.08} />
      <Bar x={88} y={74} w={36} h={3} /><Bar x={88} y={82} w={28} h={3} /><Bar x={88} y={92} w={36} h={3} /><Bar x={88} y={100} w={24} h={3} />
      <text {...caption} x={92} y={134} textAnchor="middle" fontSize={8}>Modern</text>
    </g>

    <g className={CC.rise} style={cue(0.1)}>
      <Panel x={48} y={152} w={88} h={56} r={6} fill={ACCENT} fillOpacity={0.1} stroke={ACCENT} strokeOpacity={0.7} />
      <Bar x={60} y={160} w={32} h={4} o={0.4} />
      <Bar x={60} y={170} w={64} h={3} /><Bar x={60} y={178} w={56} h={3} /><Bar x={60} y={188} w={64} h={3} /><Bar x={60} y={196} w={40} h={3} />
      <text {...caption} x={92} y={222} textAnchor="middle" fontSize={8} fill={ACCENT}>Classic</text>
    </g>
    <Focus x={48} y={152} w={88} h={56} r={6} at={0.6} t={0.6} />
    <g className={CC.pop} style={cue(0.9)}>
      <circle cx={128} cy={160} r={5} fill={ACCENT} />
      <path d="M125.5 160l2 2 3-3.5" fill="none" stroke={INK} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <Edge d="M140 180h28" uid={uid} />
    <Token d="M140 180h28" at={1.2} t={0.4} />

    <g className={CC.rise} style={cue(0.2)}>
      <Panel x={48} y={240} w={88} h={56} r={6} />
      <rect x={56} y={248} width={72} height={8} rx={2} fill="#0B1426" fillOpacity={0.1} />
      <Bar x={56} y={264} w={56} h={3} /><Bar x={56} y={272} w={44} h={3} /><Bar x={56} y={280} w={60} h={3} />
      <text {...caption} x={92} y={310} textAnchor="middle" fontSize={8}>Minimal</text>
    </g>

    <Panel x={176} y={48} w={216} h={272} />
    <g className={CC.rise} style={cue(1.6)}>
      <Bar x={196} y={72} w={96} h={8} o={0.45} />
      <Bar x={196} y={88} w={64} h={4} o={0.2} />
      <circle cx={364} cy={80} r={16} fill="#0B1426" fillOpacity={0.06} stroke={LINE} strokeWidth={1.25} />
      <circle cx={364} cy={76} r={5} fill="#0B1426" fillOpacity={0.25} />
      <path d="M354 92a10 10 0 0 1 20 0" fill="#0B1426" fillOpacity={0.25} />
    </g>

    <g className={CC.rise} style={cue(1.8)}><Bar x={196} y={118} w={56} h={5} fill={ACCENT} o={0.6} /></g>
    <g className={CC.pop} style={cue(2.8)}><Tag x={328} y={116} text="AI refine" tone="accent" /></g>
    <g className={CC.rise} style={cue(1.8)}>
      <rect x={190} y={126} width={188} height={34} rx={4} fill={ACCENT} fillOpacity={0.05} stroke={ACCENT} strokeOpacity={0.45} strokeWidth={1.25} strokeDasharray="4 4" />
      <Bar x={196} y={132} w={160} o={0.22} />
      <Bar x={196} y={142} w={152} o={0.22} />
      <Bar x={196} y={152} w={104} o={0.22} />
    </g>
    <Sweep uid={uid} x={190} y={126} w={188} h={34} at={2.95} t={1} band={48} />
    <path d={star(368, 143, 8)} fill={ACCENT} className={CC.pop} style={cue(3.6)} />

    <g className={CC.rise} style={cue(2.0)}>
      <Bar x={196} y={176} w={72} h={5} fill={ACCENT} o={0.6} />
      <Bar x={196} y={190} w={88} h={5} o={0.35} />
      <text {...mono} x={380} y={196} fontSize={8} textAnchor="end" fill={TEXT_MUTED}>2022 to now</text>
      <Bar x={196} y={202} w={168} h={3} /><Bar x={196} y={212} w={136} h={3} />
      <Bar x={196} y={228} w={72} h={5} o={0.35} />
      <text {...mono} x={380} y={234} fontSize={8} textAnchor="end" fill={TEXT_MUTED}>2019 to 22</text>
      <Bar x={196} y={240} w={152} h={3} /><Bar x={196} y={250} w={120} h={3} />
    </g>
    <g className={CC.rise} style={cue(2.2)}>
      <Bar x={196} y={272} w={40} h={5} fill={ACCENT} o={0.6} />
      <Tag x={196} y={292} text="React" /><Tag x={244} y={292} text="Node" /><Tag x={286} y={292} text="SQL" /><Tag x={324} y={292} text="Figma" />
    </g>

    <Edge d="M392 116h32" uid={uid} dashed />
    <Token d="M392 116h32" at={3.9} t={0.4} />
    <g className={CC.rise} style={cue(4.3)}>
      <Panel x={432} y={64} w={168} h={96} />
      <text {...caption} x={444} y={84} fill={TEXT}>Suggestion</text>
    </g>
    <g className={CC.grow} style={cue(4.5, 0.7)}><Bar x={444} y={96} w={136} fill={ACCENT} o={0.6} /></g>
    <g className={CC.grow} style={cue(4.6, 0.7)}><Bar x={444} y={106} w={96} fill={ACCENT} o={0.45} /></g>
    <text {...caption} x={444} y={128} fontSize={8} className={CC.fade} style={cue(4.75)}>stronger verbs</text>
    <g className={CC.pop} style={cue(5.0)}><Tag x={444} y={148} text="Accept" tone="green" /></g>
    <g className={CC.pop} style={cue(5.1)}><Tag x={500} y={148} text="Retry" /></g>

    <rect x={432} y={184} width={168} height={32} rx={8} fill={ACCENT} fillOpacity={0.16} stroke={ACCENT} strokeOpacity={0.5} strokeWidth={1.25} />
    <Focus x={432} y={184} w={168} h={32} r={8} at={5.6} t={0.8} />
    <path d="M460 193v10m-4-4l4 4 4-4M454 206h12" fill="none" stroke={ACCENT} strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round" />
    <Ping cx={460} cy={198} r={9} at={6.2} />
    <text {...label} x={524} y={204} textAnchor="middle" fill={WHITE}>Export PDF</text>
    <Tag x={432} y={248} text="Crop image" />
    <Tag x={508} y={248} text="Gemini" tone="accent" />
  </CoverFrame>
);

export const LLM_COVERS: Record<string, CoverComponent> = {
  'enterprise-rag': EnterpriseRag,
  'agentic-mcp': AgenticMcp,
  adigaze: AdiGaze,
};
