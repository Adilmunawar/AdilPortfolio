'use client';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE_SOFT, mono, NODE_FILL_2, Panel, Ping, ROSE, Tag, TEXT_MUTED, Token, type CoverComponent } from '../shared';

const INK = '#FFFFFF';

/* A transient highlight over a line of text or a row for its cue window (seconds). */
function Highlight({ x, y, w, h, at, t = 0.9, tone = ACCENT }: { x: number; y: number; w: number; h: number; at: number; t?: number; tone?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={3} fill={tone} fillOpacity={0.14} className={CC.flash} style={cue(at, t)} />;
}

/* A transient dashed overlay on a connector while traffic crosses it. */
function Flow({ d, at, t = 0.9, tone = ACCENT }: { d: string; at: number; t?: number; tone?: string }) {
  return (
    <g className={CC.flash} style={cue(at, t)}>
      <path d={d} fill="none" stroke={tone} strokeOpacity={0.85} strokeWidth={1.25} strokeDasharray="4 4" />
    </g>
  );
}

/* Cover: agent tool call -> five server checks in order -> handler hits the internal system -> result back.
   11.2 s timeline: the agent picks a tool and calls it, the server validates, checks the permission tier, budget,
   idempotency claim and audit row one after another, the handler calls the Orders API, and the result returns. */
const McpCover: CoverComponent = ({ uid, title, className }) => {
  const stages = ['validate schema', 'permission tier', 'session budget', 'idempotency claim', 'audit row'];
  const systems: [number, string][] = [[72, 'Orders API'], [136, 'PostgreSQL'], [200, 'Jobs queue']];
  const stageAt = (i: number) => 1.6 + i * 0.42;
  const toOrders = 'M392 160C420 160 420 96 444 96';
  const fromOrders = 'M444 96C420 96 420 160 392 160';
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 160, 220]} loop={11.2}>
      <text {...caption} x={40} y={52}>Agent</text>
      <text {...caption} x={320} y={52} textAnchor="middle">MCP tool server</text>
      <text {...caption} x={600} y={52} textAnchor="end">Internal systems</text>

      <Panel x={40} y={72} w={152} h={176} />
      <text {...label} x={56} y={96}>LLM agent</text>
      <rect x={50} y={117} width={100} height={15} rx={3} fill={ACCENT} fillOpacity={0.14} className={CC.fade} style={cue(0.55, 0.4)} />
      <text {...mono} x={56} y={128} fill={ACCENT}>lookup_order(...)</text>
      <text {...mono} x={56} y={152} fill={ACCENT}>create_refund(...)</text>
      <text {...mono} x={56} y={176} fill={ACCENT}>get_job(...)</text>
      <g className={CC.pop} style={cue(6.85)}>
        <path d="M158 125l3 3 6-6" fill="none" stroke={GREEN} strokeWidth={1.5} strokeLinecap="round" />
      </g>
      <rect x={56} y={196} width={6} height={11} fill={ACCENT} />
      <text {...caption} x={56} y={232}>tool_use blocks</text>

      <Panel x={248} y={72} w={144} h={176} />
      {stages.map((s, i) => (
        <g key={s}>
          <rect x={256} y={93 + i * 28} width={128} height={15} rx={3} fill={ACCENT} fillOpacity={0.14} className={CC.flash} style={cue(stageAt(i), 0.55)} />
          <circle cx={262} cy={101 + i * 28} r={2.5} fill={ACCENT} fillOpacity={0.45} />
          <g className={CC.pop} style={cue(stageAt(i) + 0.3)}>
            <circle cx={262} cy={101 + i * 28} r={2.5} fill={GREEN} />
          </g>
          <text {...caption} x={272} y={104 + i * 28}>{s}</text>
        </g>
      ))}
      <text {...caption} x={272} y={232} fill={TEXT_MUTED}>then the handler</text>

      {systems.map(([y, name]) => (
        <g key={name}>
          <Panel x={448} y={y} w={152} h={48} fill={NODE_FILL_2} />
          <text {...label} x={464} y={y + 28}>{name}</text>
        </g>
      ))}
      <Focus x={449} y={73} w={150} h={46} at={4.6} t={1} />

      <Edge uid={uid} d="M192 140H244" />
      <Edge uid={uid} d="M248 180H196" />
      <text {...caption} x={218} y={132} textAnchor="middle">call</text>
      <text {...caption} x={218} y={196} textAnchor="middle">result</text>
      <Edge uid={uid} d={toOrders} dashed />
      <Edge uid={uid} d="M392 160H444" dashed />
      <Edge uid={uid} d="M392 160C420 160 420 224 444 224" dashed />
      <g className={CC.flash} style={cue(3.95, 1.6)}>
        <path d={toOrders} fill="none" stroke={ACCENT} strokeOpacity={0.85} strokeWidth={1.25} strokeDasharray="4 4" />
      </g>

      <Token d="M192 140 L244 140" at={1.0} t={0.45} />
      <Token d={toOrders} at={4.0} t={0.65} />
      <Token d={fromOrders} at={5.6} t={0.65} tone={GREEN} />
      <Token d="M248 180 L196 180" at={6.35} t={0.45} tone={GREEN} />

      <Tag x={40} y={292} text="JSON-RPC" />
      <Tag x={120} y={292} text="Zod schemas" tone="accent" />
      <Tag x={220} y={292} text="Scoped permissions" tone="amber" />
      <Tag x={356} y={292} text="Audit trail" tone="green" />
    </CoverFrame>
  );
};

/* 11.2 s timeline: the agent reads the tool list and emits one call; the server validates, checks the tier and the
   budget (each stage turns green as it passes), the handler runs create_refund, the audit row is written, the result
   returns, and the agent reads it and decides to call again or answer. */
const AgentLoop: CoverComponent = ({ uid, title, className }) => {
  const steps: [string, number][] = [['1  read the tool list', 0.2], ['2  emit one tool call', 1.2], ['3  read structured result', 6.8], ['4  call again or answer', 7.8]];
  /* name, highlight cue, highlight length, cue when it turns green */
  const stages: [string, number, number, number][] = [
    ['validate arguments', 2.3, 0.5, 2.7],
    ['permission tier', 2.8, 0.5, 3.2],
    ['budget check', 3.3, 0.5, 3.7],
    ['handler', 3.8, 2.0, 5.8],
    ['audit row', 5.8, 0.5, 6.2],
  ];
  const tools: [number, string, string, 'green' | 'amber' | 'accent'][] = [
    [88, 'lookup_order', 'read', 'green'],
    [158, 'create_refund', 'write', 'amber'],
    [228, 'start_export', 'job', 'accent'],
  ];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[332, 176, 220]} loop={11.2}>
      <g>
        <text {...caption} x={40} y={56}>Model side</text>
        <text {...caption} x={332} y={56} textAnchor="middle">Protocol boundary</text>
        <text {...caption} x={600} y={56} textAnchor="end">Handlers</text>

        <Panel x={40} y={80} w={168} h={200} />
        <text {...label} x={56} y={104}>Agent loop</text>
        {steps.map(([s, sec], i) => (
          <g key={s}>
            <Highlight x={50} y={125 + i * 24} w={148} h={15} at={sec} t={1} />
            <text {...caption} x={56} y={136 + i * 24}>{s}</text>
          </g>
        ))}
        <circle cx={64} cy={252} r={7} fill="none" stroke={ACCENT} strokeOpacity={0.8} strokeWidth={1.25} strokeDasharray="6 5" />
        <circle cx={64} cy={252} r={7} fill={ACCENT} fillOpacity={0.35} stroke={ACCENT} strokeWidth={1.5} className={CC.flash} style={cue(7.8, 1)} />
        <text {...caption} x={80} y={256}>until the final answer</text>

        <Panel x={264} y={80} w={136} h={200} />
        <text {...label} x={332} y={104} textAnchor="middle">MCP server</text>
        {stages.map(([s, sec, len], i) => (
          <g key={s}>
            <rect x={276} y={116 + i * 28} width={112} height={20} rx={4} fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth={1} />
            <rect x={276} y={116 + i * 28} width={112} height={20} rx={4} fill={ACCENT} fillOpacity={0.2} className={CC.flash} style={cue(sec, len)} />
            <text {...caption} x={332} y={130 + i * 28} textAnchor="middle">{s}</text>
          </g>
        ))}
        {stages.map(([s, , , done], i) => (
          <rect key={`ok-${s}`} x={276} y={116 + i * 28} width={112} height={20} rx={4} fill={GREEN} fillOpacity={0.08} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1} className={CC.fade} style={cue(done, 0.4)} />
        ))}

        {tools.map(([y, name, tier, tone]) => (
          <g key={name}>
            <Panel x={456} y={y} w={144} h={44} />
            <text {...mono} x={468} y={y + 26} fill={ACCENT}>{name}</text>
            <Tag x={552} y={y + 22} text={tier} tone={tone} />
          </g>
        ))}
        <Focus x={457} y={159} w={142} h={42} at={4.3} t={1} tone={AMBER} />

        <Edge uid={uid} d="M208 150H260" />
        <text {...caption} x={236} y={142} textAnchor="middle">tools/call</text>
        <Edge uid={uid} d="M264 214H212" />
        <text {...caption} x={238} y={230} textAnchor="middle">result</text>
        <Edge uid={uid} d="M400 180C428 180 428 110 452 110" dashed />
        <Edge uid={uid} d="M400 180H452" dashed />
        <Edge uid={uid} d="M400 180C428 180 428 250 452 250" dashed />
        <Flow d="M400 180H452" at={3.8} t={1} tone={AMBER} />

        <Token d="M208 150 L260 150" at={1.8} t={0.5} />
        <Token d="M400 180 L452 180" at={3.8} t={0.5} tone={AMBER} />
        <Token d="M452 180 L400 180" at={5.3} t={0.5} tone={GREEN} />
        <Token d="M264 214 L212 214" at={6.3} t={0.5} tone={GREEN} />

        <Tag x={40} y={316} text="JSON-RPC 2.0" />
        <Tag x={136} y={316} text="schema is the prompt" tone="accent" />
        <Tag x={284} y={316} text="typed errors" tone="rose" />
        <Tag x={380} y={316} text="audit every call" tone="green" />
      </g>
    </CoverFrame>
  );
};

/* 12 s timeline: attempt 1 claims k1 (pending), reaches upstream and the refund is created, the row turns done, but
   the response is lost on the way back and the agent times out; attempt 2 sends the same key, the store matches the
   fingerprint, upstream is skipped and the stored result is replayed to the agent. */
const IdempotentRetry: CoverComponent = ({ uid, title, className }) => {
  const lanes: [number, string][] = [[96, 'Agent'], [176, 'Server'], [256, 'Upstream']];
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[300, 176, 220]} loop={12}>
      <g>
        <text {...caption} x={40} y={56}>Same intent, same key</text>
        <text {...caption} x={600} y={56} textAnchor="end">Second call is deduplicated</text>

        {lanes.map(([y, name]) => (
          <g key={name}>
            <text {...label} x={40} y={y + 4}>{name}</text>
            <path d={`M112 ${y}H456`} stroke={LINE_SOFT} strokeWidth={1.25} />
          </g>
        ))}

        <Edge uid={uid} d="M176 100V170" />
        <text {...mono} x={168} y={140} textAnchor="end" fill={ACCENT}>create_refund k1</text>
        <Edge uid={uid} d="M176 180V250" />
        <Edge uid={uid} d="M200 252V182" />
        <text {...caption} x={208} y={220}>refund created</text>
        <path d="M200 172V112" stroke={ROSE} strokeOpacity={0.7} strokeWidth={1.25} strokeDasharray="3 3" />
        <path d="M196 128l8 8M204 128l-8 8" fill="none" stroke={ROSE} strokeOpacity={0.8} strokeWidth={1.25} strokeLinecap="round" />
        <g className={CC.flash} style={cue(3.8, 0.7)}>
          <path d="M196 128l8 8M204 128l-8 8" fill="none" stroke={ROSE} strokeWidth={2.5} strokeLinecap="round" />
        </g>
        <Ping cx={200} cy={132} r={8} at={3.8} tone={ROSE} />
        <text {...caption} x={210} y={124} fill={ROSE}>response lost</text>

        <Edge uid={uid} d="M336 100V170" />
        <text {...mono} x={328} y={140} textAnchor="end" fill={ACCENT}>same key k1</text>
        <Edge uid={uid} d="M348 180H476" dashed />
        <Flow d="M348 180H476" at={5.5} t={0.9} tone={AMBER} />
        <Edge uid={uid} d="M360 172V112" />
        <Highlight x={364} y={130} w={66} h={14} at={8.6} t={1.2} tone={GREEN} />
        <text {...caption} x={368} y={140} fill={GREEN}>replayed: true</text>
        <path d="M336 184V224" stroke={ROSE} strokeOpacity={0.6} strokeWidth={1.25} strokeDasharray="3 3" />
        <g className={CC.flash} style={cue(6.5, 0.7)}>
          <path d="M336 184V224" fill="none" stroke={ROSE} strokeWidth={2.5} strokeDasharray="3 3" />
        </g>
        <text {...caption} x={344} y={244} fill={ROSE}>upstream skipped</text>

        <Panel x={480} y={140} w={120} h={80} stroke={ACCENT} strokeOpacity={0.5} />
        <Focus x={481} y={141} w={118} h={78} at={6.3} t={1} />
        <text {...caption} x={540} y={158} textAnchor="middle">idempotency store</text>
        <rect x={490} y={166} width={100} height={20} rx={4} fill={INK} stroke={LINE_SOFT} strokeWidth={1} />
        <text {...mono} x={498} y={180} fill={GREEN}>k1: done</text>
        <g className={CC.flash} style={cue(0.9, 2.9)}>
          <rect x={490} y={166} width={100} height={20} rx={4} fill={INK} />
          <text {...mono} x={498} y={180} fill={AMBER}>k1: pending</text>
        </g>
        <rect x={490} y={166} width={100} height={20} rx={4} fill="none" stroke={GREEN} strokeOpacity={0.8} strokeWidth={1.25} pathLength={1} className={CC.draw} style={cue(3.45, 0.6)} />
        <rect x={490} y={166} width={100} height={20} rx={4} fill={GREEN} fillOpacity={0.14} stroke={GREEN} strokeWidth={1.25} className={CC.flash} style={cue(6.3, 1)} />
        <text {...caption} x={540} y={208} textAnchor="middle" fill={GREEN}>fingerprint matches</text>
        <text {...caption} x={540} y={236} textAnchor="middle" fill={TEXT_MUTED}>claimed on attempt 1</text>

        <Token d="M176 100 L176 170" at={0.4} t={0.5} />
        <Token d="M176 180 L176 250" at={1.3} t={0.5} />
        <Token d="M200 252 L200 182" at={2.9} t={0.5} tone={GREEN} />
        <Token d="M200 172 L200 134" at={3.4} t={0.4} tone={GREEN} />
        <Token d="M336 100 L336 170" at={5.0} t={0.5} />
        <Token d="M348 180 L476 180" at={5.5} t={0.8} tone={AMBER} />
        <Token d="M476 180 L348 180" at={7.3} t={0.8} tone={GREEN} />
        <Token d="M360 172 L360 112" at={8.1} t={0.5} tone={GREEN} />

        <Edge uid={uid} d="M112 300H456" />
        <text {...caption} x={464} y={304}>time</text>
        <text {...mono} x={176} y={320} textAnchor="middle">attempt 1</text>
        <text {...mono} x={336} y={320} textAnchor="middle">attempt 2</text>
        <Highlight x={152} y={326} w={48} h={14} at={4.4} t={1} tone={ROSE} />
        <text {...caption} x={176} y={336} textAnchor="middle" fill={TEXT_MUTED}>timeout</text>
        <Highlight x={304} y={326} w={64} h={14} at={8.6} t={1.2} tone={GREEN} />
        <text {...caption} x={336} y={336} textAnchor="middle" fill={TEXT_MUTED}>stored result</text>
      </g>
    </CoverFrame>
  );
};

/* 12 s timeline: the call arrives tagged write, the write tier routes it to PERMISSION_REQUIRED, the confirmation goes
   back to the agent, the operator approves (the pending dot turns green), the agent retries the same call, the write
   tier passes it on the confirmed path and the handler executes. */
const PermissionGate: CoverComponent = ({ uid, title, className }) => {
  const tiers: [number, string, string, string][] = [
    [84, 'read', 'runs automatically', GREEN],
    [156, 'write', 'confirmation gate', AMBER],
    [228, 'destructive', 'human approval', ROSE],
  ];
  const back = 'M600 180H612V292H120V244';
  const confirmed = 'M392 180C424 180 424 122 452 122';
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[328, 176, 220]} loop={12}>
      <g>
        <text {...caption} x={40} y={56}>Incoming call</text>
        <text {...caption} x={328} y={56} textAnchor="middle">Tier declared at registration</text>
        <text {...caption} x={600} y={56} textAnchor="end">Outcome</text>

        <Panel x={40} y={120} w={160} h={120} />
        <text {...caption} x={56} y={144}>tools/call</text>
        <text {...mono} x={56} y={168} fill={ACCENT}>create_refund</text>
        <text {...mono} x={56} y={190}>amountMinor: 4200</text>
        <Highlight x={50} y={201} w={70} h={15} at={0.2} tone={AMBER} />
        <Highlight x={50} y={157} w={90} h={15} at={5.6} tone={GREEN} />
        <text {...mono} x={56} y={212} fill={AMBER}>tier: write</text>

        {tiers.map(([y, name, sub, tone]) => (
          <g key={name}>
            <Panel x={264} y={y} w={128} h={48} stroke={tone} strokeOpacity={0.55} />
            <text {...label} x={276} y={y + 20} fill={tone}>{name}</text>
            <text {...caption} x={276} y={y + 36}>{sub}</text>
          </g>
        ))}
        <Focus x={265} y={157} w={126} h={46} at={1.15} t={0.9} tone={AMBER} />
        <Focus x={265} y={157} w={126} h={46} at={6.55} t={0.9} tone={GREEN} />

        <Panel x={456} y={84} w={144} h={48} stroke={GREEN} strokeOpacity={0.4} />
        <Focus x={457} y={85} w={142} h={46} at={8.1} t={1} tone={GREEN} />
        <text {...caption} x={468} y={104} fill={GREEN}>execute handler</text>
        <text {...caption} x={468} y={120}>result returned</text>

        <Panel x={456} y={156} w={144} h={48} stroke={AMBER} strokeOpacity={0.55} />
        <Focus x={457} y={157} w={142} h={46} at={2.45} t={0.9} tone={AMBER} />
        <text {...mono} x={468} y={176} fill={AMBER}>PERMISSION_REQUIRED</text>
        <text {...caption} x={468} y={192}>with a confirmationId</text>
        <circle cx={588} cy={168} r={3} fill={AMBER} />
        <Ping cx={588} cy={168} r={5} at={2.9} tone={AMBER} />
        <g className={CC.pop} style={cue(5.4)}>
          <circle cx={588} cy={168} r={3} fill={GREEN} />
        </g>

        <Panel x={456} y={228} w={144} h={48} stroke={ROSE} strokeOpacity={0.4} />
        <text {...caption} x={468} y={248} fill={ROSE}>blocked</text>
        <text {...caption} x={468} y={264}>logged, never executed</text>

        <Edge uid={uid} d="M200 180H260" />
        <Edge uid={uid} d="M392 108H452" dashed />
        <Edge uid={uid} d="M392 180H452" dashed />
        <Edge uid={uid} d="M392 252H452" dashed />
        <Edge uid={uid} d={confirmed} dashed opacity={0.55} />
        <Flow d={confirmed} at={7.4} t={0.9} tone={GREEN} />
        <path d={back} fill="none" stroke={AMBER} strokeOpacity={0.6} strokeWidth={1.25} strokeDasharray="4 4" markerEnd={`url(#${uid}-arrow)`} />
        <path d={back} fill="none" stroke={GREEN} strokeOpacity={0.9} strokeWidth={1.5} strokeLinecap="round" pathLength={1} className={CC.draw} style={cue(3.3, 1.4)} />
        <Highlight x={222} y={302} w={288} h={14} at={4.9} t={1} tone={GREEN} />
        <text {...caption} x={366} y={312} textAnchor="middle">operator approves, agent retries with the same idempotencyKey</text>

        <Token d="M200 180 L260 180" at={0.7} t={0.45} tone={AMBER} />
        <Token d="M392 180 L452 180" at={2.0} t={0.45} tone={AMBER} />
        <Token d="M200 180 L260 180" at={6.1} t={0.45} tone={GREEN} />
        <Token d={confirmed} at={7.4} t={0.7} tone={GREEN} />

        <Tag x={40} y={340} text="read: auto" tone="green" />
        <Tag x={124} y={340} text="write: confirm" tone="amber" />
        <Tag x={228} y={340} text="destructive: human" tone="rose" />
      </g>
    </CoverFrame>
  );
};

export const COVER: CoverComponent = McpCover;

export const FIGURES: Record<string, CoverComponent> = {
  'mcp-tool-server-design/agent-loop': AgentLoop,
  'mcp-tool-server-design/idempotent-retry': IdempotentRetry,
  'mcp-tool-server-design/permission-gate': PermissionGate,
};
