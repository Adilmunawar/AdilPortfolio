'use client';
import type { CSSProperties } from 'react';
import { ACCENT, AMBER, caption, CC, CoverFrame, cue, Edge, Focus, GREEN, label, LINE, LINE_SOFT, mono, NODE_FILL_2, Panel, Ping, ride, ROSE, Tag, TEXT_MUTED, Token, type CoverComponent } from '../shared';

/* A heap row: tenant stripe on the left, name on the right. */
function Row({ x, y, w, tenant, name, tone, className, style }: { x: number; y: number; w: number; tenant: string; name: string; tone: string; className?: string; style?: CSSProperties }) {
  return (
    <g className={className} style={style}>
      <rect x={x} y={y} width={w} height={18} rx={3} fill={NODE_FILL_2} stroke={LINE_SOFT} strokeWidth={1} />
      <rect x={x} y={y} width={4} height={18} rx={2} fill={tone} fillOpacity={0.9} />
      <text {...mono} x={x + 12} y={y + 12.5} fill={tone}>{tenant}</text>
      <text {...mono} x={x + 26} y={y + 12.5}>{name}</text>
    </g>
  );
}

const HEAP: [string, string][] = [
  ['A', 'acme one'], ['B', 'globex one'], ['A', 'acme two'], ['B', 'globex two'],
  ['A', 'acme three'], ['B', 'globex three'], ['A', 'acme four'], ['B', 'globex four'],
];

/* Cover: a select from tenant A passes the policy gate; tenant B rows stop inside it.
   9.6 s timeline: the tenant list resolves once (InitPlan), the scan steps through the heap row by row, every row is
   tested by the USING clause, tenant A rows continue into the result and tenant B rows stop inside the gate. */
const Cover: CoverComponent = ({ uid, title, className }) => {
  const rows = HEAP.slice(0, 6);
  const rowY = (i: number) => 88 + i * 30;
  const visit = (i: number) => 0.4 + i * 0.7;
  let out = 0;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 170, 220]} loop={9.6}>
      <text {...caption} x={40} y={44}>select from projects as a member of tenant A</text>
      <text {...caption} x={600} y={44} textAnchor="end">Rows returned</text>

      <Panel x={40} y={56} w={176} h={240} />
      <text {...caption} x={56} y={76}>heap: projects</text>
      {rows.map(([t, n], i) => (
        <Row key={n} x={56} y={rowY(i)} w={144} tenant={t} name={n} tone={t === 'A' ? GREEN : ROSE} />
      ))}
      <rect x={56} y={rowY(0)} width={144} height={18} rx={3} fill={ACCENT} fillOpacity={0.14} stroke={ACCENT} strokeOpacity={0.6} strokeWidth={1}
        className={CC.move} style={ride(`M0 0 L0 ${rowY(5) - rowY(0)}`, visit(0), 0.7 * rows.length, 'steps(6, jump-none)')} />

      <Panel x={248} y={56} w={144} h={240} />
      <text {...caption} x={264} y={76}>policy gate</text>
      <text {...mono} x={264} y={104} fill={ACCENT}>using (</text>
      <text {...mono} x={264} y={118} fill={ACCENT}> tenant_id = any(</text>
      <text {...mono} x={264} y={132} fill={ACCENT}>  (select app.</text>
      <text {...mono} x={264} y={146} fill={ACCENT}>   my_tenant_ids())</text>
      <text {...mono} x={264} y={160} fill={ACCENT}>)</text>
      <g className={CC.rise} style={cue(0.1)}>
        <text {...mono} x={264} y={190} fill={GREEN}>$0 = {'{A}'}</text>
        <text {...caption} x={264} y={206}>resolved once</text>
      </g>
      <g className={CC.fade} style={cue(visit(1) + 0.6)}><text {...caption} x={264} y={256} fill={ROSE}>B rows: using is false</text></g>
      <g className={CC.fade} style={cue(visit(0) + 0.6)}><text {...caption} x={264} y={272} fill={GREEN}>A rows: using is true</text></g>

      <Panel x={424} y={56} w={176} h={240} />
      <text {...caption} x={440} y={76}>result</text>
      {rows.map(([t, n], i) => {
        if (t !== 'A') return null;
        const j = out++;
        const y0 = rowY(i) + 9;
        const y1 = rowY(j) + 9;
        return (
          <g key={n}>
            <g className={CC.rise} style={cue(visit(i) + 1.3)}>
              <Row x={440} y={rowY(j)} w={144} tenant={t} name={n} tone={GREEN} />
            </g>
            <Edge d={`M200 ${y0}H248`} opacity={0.7} />
            <Edge d={`M392 ${y0}C416 ${y0} 416 ${y1} 440 ${y1}`} opacity={0.7} />
            <Token d={`M200 ${y0}H286`} at={visit(i) + 0.1} t={0.45} tone={GREEN} />
            <Token d={`M286 ${y0}H392C416 ${y0} 416 ${y1} 440 ${y1}`} at={visit(i) + 0.6} t={0.7} tone={GREEN} />
          </g>
        );
      })}
      {rows.map(([t, n], i) => {
        if (t !== 'B') return null;
        const y0 = rowY(i) + 9;
        return (
          <g key={n}>
            <Edge d={`M200 ${y0}H248`} dashed opacity={0.5} />
            <Token d={`M200 ${y0}H286`} at={visit(i) + 0.1} t={0.45} tone={ROSE} />
            <Ping cx={286} cy={y0} r={5} at={visit(i) + 0.5} tone={ROSE} />
          </g>
        );
      })}

      <Tag x={40} y={324} text="USING per row" tone="accent" />
      <Tag x={140} y={324} text="WITH CHECK per write" tone="amber" />
      <Tag x={274} y={324} text="InitPlan, not per row call" tone="green" />
      <Tag x={438} y={324} text="service role bypasses" tone="rose" />
    </CoverFrame>
  );
};

/* Figure 1: eight heap rows through the USING gate; the four from tenant A reach the result.
   9.6 s timeline: $0 resolves once, the scan cursor steps through the eight heap rows, each row rides into the gate,
   tenant A rows continue into the result set one by one and tenant B rows stop inside the gate. */
const PolicyGate: CoverComponent = ({ uid, title, className }) => {
  const rowY = (i: number) => 88 + i * 26;
  const visit = (i: number) => 0.6 + i * 0.6;
  let out = 0;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 220]} loop={9.6}>
      <text {...caption} x={40} y={44}>select id, name from projects, caller belongs to tenant A</text>
      <text {...caption} x={600} y={44} textAnchor="end">Result set</text>

      <Panel x={40} y={56} w={176} h={256} />
      <text {...caption} x={56} y={76}>heap: rows the scan visits</text>
      {HEAP.map(([t, n], i) => (
        <Row key={n} x={56} y={rowY(i)} w={144} tenant={t} name={n} tone={t === 'A' ? GREEN : ROSE} />
      ))}
      <rect x={56} y={rowY(0)} width={144} height={18} rx={3} fill={ACCENT} fillOpacity={0.14} stroke={ACCENT} strokeOpacity={0.6} strokeWidth={1}
        className={CC.move} style={ride(`M0 0 L0 ${rowY(7) - rowY(0)}`, visit(0), 0.6 * HEAP.length, 'steps(8, jump-none)')} />

      <Panel x={248} y={56} w={144} h={256} />
      <text {...caption} x={264} y={76}>policy for select</text>
      <text {...mono} x={264} y={104} fill={ACCENT}>using (</text>
      <text {...mono} x={264} y={118} fill={ACCENT}> tenant_id = any(</text>
      <text {...mono} x={264} y={132} fill={ACCENT}>  (select app.</text>
      <text {...mono} x={264} y={146} fill={ACCENT}>   my_tenant_ids())</text>
      <text {...mono} x={264} y={160} fill={ACCENT}>)</text>
      <g className={CC.rise} style={cue(0.1)}>
        <text {...mono} x={264} y={190} fill={GREEN}>$0 = {'{A}'}</text>
        <text {...caption} x={264} y={206}>InitPlan, evaluated once</text>
      </g>
      <g className={CC.fade} style={cue(visit(1) + 0.6)}><text {...caption} x={264} y={256} fill={ROSE}>B rows: using is false</text></g>
      <g className={CC.fade} style={cue(visit(0) + 0.6)}><text {...caption} x={264} y={272} fill={GREEN}>A rows: using is true</text></g>
      <text {...caption} x={264} y={292} fill={TEXT_MUTED}>dropped rows never</text>
      <text {...caption} x={264} y={306} fill={TEXT_MUTED}>leave the scan</text>

      <Panel x={424} y={56} w={176} h={256} />
      <text {...caption} x={440} y={76}>rows returned to the client</text>
      {HEAP.map(([t, n], i) => {
        if (t !== 'A') return null;
        const j = out++;
        const y0 = rowY(i) + 9;
        const y1 = rowY(j) + 9;
        return (
          <g key={n}>
            <Row x={440} y={rowY(j)} w={144} tenant={t} name={n} tone={GREEN} className={CC.rise} style={cue(visit(i) + 1.3)} />
            <Edge d={`M200 ${y0}H248`} opacity={0.7} />
            <Edge d={`M392 ${y0}C416 ${y0} 416 ${y1} 440 ${y1}`} opacity={0.7} />
            <Token d={`M200 ${y0}H286`} at={visit(i) + 0.1} t={0.45} tone={GREEN} />
            <Token d={`M286 ${y0}H392C416 ${y0} 416 ${y1} 440 ${y1}`} at={visit(i) + 0.6} t={0.7} tone={GREEN} />
          </g>
        );
      })}
      {HEAP.map(([t, n], i) => {
        if (t !== 'B') return null;
        const y0 = rowY(i) + 9;
        return (
          <g key={n}>
            <Edge d={`M200 ${y0}H248`} dashed opacity={0.5} />
            <Token d={`M200 ${y0}H286`} at={visit(i) + 0.1} t={0.45} tone={ROSE} />
            <Ping cx={286} cy={y0} r={5} at={visit(i) + 0.5} tone={ROSE} />
          </g>
        );
      })}

      <Tag x={40} y={334} text="USING evaluated per row" tone="accent" />
      <Tag x={189} y={334} text="InitPlan $0 once" tone="green" />
      <Tag x={299} y={334} text="other tenants never leave the scan" tone="rose" />
    </CoverFrame>
  );
};

/* Figure 2: a correlated subplan fans one call per row into the membership check; the InitPlan form calls once.
   9.6 s timeline, both plans side by side: below, InitPlan 1 runs once, hands $0 to the index condition and the index
   visits only the four matching cells; above, the cursor steps through all twelve cells and every visit sends its own
   probe into SubPlan 1, which stays busy until the last row, then the call count lands. */
const InitPlanVsPerRow: CoverComponent = ({ uid, title, className }) => {
  const cells = Array.from({ length: 12 }, (_, i) => 56 + i * 24);
  const matching = [0, 3, 6, 9];
  const isMatch = new Set(matching);
  const visit = (i: number) => 0.4 + i * 0.36;
  const probe = (cx: number) => `M${cx + 10} 106C${cx + 10} 150 380 150 416 99`;
  const lastHit = visit(11) + 0.7;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 240]} loop={9.6}>
      <text {...caption} x={40} y={44}>Correlated subquery in the policy</text>
      <text {...caption} x={600} y={44} textAnchor="end">one membership probe per row</text>

      <Panel x={40} y={56} w={560} h={120} />
      <text {...label} x={56} y={78}>Seq Scan on projects</text>
      {cells.map((cx, i) => (
        <g key={cx}>
          <rect x={cx} y={92} width={20} height={14} rx={2} fill={isMatch.has(i) ? GREEN : ROSE} fillOpacity={isMatch.has(i) ? 0.55 : 0.35} stroke={LINE_SOFT} strokeWidth={1} />
          <path d={probe(cx)} fill="none" stroke={LINE} strokeWidth={1} opacity={0.6} />
          <Token d={probe(cx)} at={visit(i)} t={0.7} tone={ROSE} r={2} />
        </g>
      ))}
      <rect x={cells[0]} y={92} width={20} height={14} rx={2} fill={ACCENT} fillOpacity={0.14} stroke={ACCENT} strokeOpacity={0.6} strokeWidth={1}
        className={CC.move} style={ride(`M0 0 L${cells[11] - cells[0]} 0`, visit(0), 0.36 * cells.length, 'steps(12, jump-none)')} />
      <rect x={420} y={84} width={164} height={30} rx={4} fill={NODE_FILL_2} stroke={ROSE} strokeOpacity={0.7} strokeWidth={1.25} />
      <rect x={420} y={84} width={164} height={30} rx={4} fill="none" stroke={ROSE} strokeWidth={2} className={CC.flash} style={cue(visit(0) + 0.6, lastHit - visit(0) - 0.4)} />
      <text {...mono} x={428} y={97} fill={ROSE}>SubPlan 1</text>
      <text {...caption} x={428} y={109}>memberships probe + auth.uid()</text>
      <g className={CC.rise} style={cue(lastHit + 0.1)}><text {...mono} x={420} y={136} fill={ROSE}>calls: 12, one per row visited</text></g>
      <text {...mono} x={420} y={150} fill={TEXT_MUTED}>its own policy runs each time</text>
      <text {...mono} x={56} y={166} fill={ROSE}>Filter: (SubPlan 1)</text>

      <text {...caption} x={40} y={188}>InitPlan in the policy</text>
      <text {...caption} x={600} y={188} textAnchor="end">one lookup, then the index</text>

      <Panel x={40} y={200} w={560} h={120} />
      <text {...label} x={56} y={222}>Index Scan using projects_tenant_idx</text>
      {cells.map((cx, i) => (
        <rect key={cx} x={cx} y={236} width={20} height={14} rx={2} fill={isMatch.has(i) ? GREEN : 'none'} fillOpacity={0.55} stroke={isMatch.has(i) ? GREEN : LINE_SOFT} strokeOpacity={isMatch.has(i) ? 0.8 : 1} strokeWidth={1} strokeDasharray={isMatch.has(i) ? undefined : '2 2'} />
      ))}
      {matching.map((i, k) => (
        <rect key={i} x={cells[i]} y={236} width={20} height={14} rx={2} fill="#0B1426" fillOpacity={0.22} className={CC.flash} style={cue(1.6 + k * 0.4, 0.6)} />
      ))}
      <rect x={420} y={228} width={164} height={30} rx={4} fill={NODE_FILL_2} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1.25} />
      <rect x={420} y={228} width={164} height={30} rx={4} fill="none" stroke={GREEN} strokeWidth={2} className={CC.flash} style={cue(0.3, 0.9)} />
      <text {...mono} x={428} y={241} fill={GREEN}>InitPlan 1 (returns $0)</text>
      <text {...caption} x={428} y={253}>app.my_tenant_ids() as a param</text>
      <Edge uid={uid} d="M420 243H352" />
      <Token d="M420 243H352" at={0.6} t={0.6} tone={GREEN} />
      <g className={CC.rise} style={cue(1.45)}><text {...mono} x={420} y={280} fill={GREEN}>calls: 1 per statement</text></g>
      <text {...mono} x={420} y={294} fill={TEXT_MUTED}>only matching rows are visited</text>
      <g className={CC.fade} style={cue(1.3)}><text {...mono} x={56} y={280} fill={GREEN}>Index Cond: (tenant_id = ANY ($0))</text></g>
      <text {...mono} x={56} y={294} fill={TEXT_MUTED}>dashed cells are skipped by the index</text>

      <Tag x={40} y={340} text="per row: N calls, N policy checks on memberships" tone="rose" />
      <Tag x={323} y={340} text="once: parameter $0 reused by every row" tone="green" />
    </CoverFrame>
  );
};

/* Figure 3: two inserts from a tenant B member; the cross tenant one stops at WITH CHECK, the other lands in the heap.
   9.6 s timeline: $0 resolves to {B}; the smuggled insert rides into the gate, WITH CHECK evaluates and it is refused
   with 42501; then the tenant B insert rides in, passes the same check and continues into the heap, where the new
   row lands and is committed. */
const WithCheckWrite: CoverComponent = ({ uid, title, className }) => {
  const rowY = (i: number) => 88 + i * 26;
  const yNew = rowY(3) + 9;
  return (
    <CoverFrame uid={uid} title={title} className={className} glow={[320, 180, 220]} loop={9.6}>
      <text {...caption} x={40} y={44}>insert into projects, caller belongs to tenant B</text>
      <text {...caption} x={600} y={44} textAnchor="end">Heap</text>

      <Panel x={40} y={56} w={160} h={256} />
      <text {...caption} x={52} y={72}>client, jwt sub = user 2</text>
      <rect x={52} y={84} width={136} height={50} rx={4} fill={NODE_FILL_2} stroke={ROSE} strokeOpacity={0.7} strokeWidth={1.25} />
      <rect x={52} y={84} width={136} height={50} rx={4} fill="none" stroke={ROSE} strokeWidth={2} className={CC.flash} style={cue(0.3, 0.9)} />
      <text {...mono} x={60} y={98}>insert into projects</text>
      <text {...mono} x={60} y={112}>(tenant_id, name)</text>
      <text {...mono} x={60} y={126} fill={ROSE}>values (A, 'smuggled')</text>
      <text {...caption} x={52} y={166} fill={TEXT_MUTED}>member of B only, so</text>
      <text {...caption} x={52} y={180} fill={TEXT_MUTED}>my_tenant_ids() = {'{B}'}</text>
      <rect x={52} y={214} width={136} height={50} rx={4} fill={NODE_FILL_2} stroke={GREEN} strokeOpacity={0.7} strokeWidth={1.25} />
      <rect x={52} y={214} width={136} height={50} rx={4} fill="none" stroke={GREEN} strokeWidth={2} className={CC.flash} style={cue(2.4, 0.9)} />
      <text {...mono} x={60} y={228}>insert into projects</text>
      <text {...mono} x={60} y={242}>(tenant_id, name)</text>
      <text {...mono} x={60} y={256} fill={GREEN}>values (B, 'ours')</text>
      <text {...caption} x={52} y={292} fill={TEXT_MUTED}>same role, same grants</text>

      <Panel x={232} y={56} w={176} h={256} />
      <text {...caption} x={248} y={72}>policy for insert</text>
      <Focus x={242} y={114} w={156} h={102} r={4} at={0.95} t={0.6} tone={AMBER} />
      <Focus x={242} y={114} w={156} h={102} r={4} at={3.05} t={0.6} tone={AMBER} />
      <text {...mono} x={248} y={126} fill={AMBER}>with check (</text>
      <text {...mono} x={248} y={140} fill={AMBER}> tenant_id = any(</text>
      <text {...mono} x={248} y={154} fill={AMBER}>  (select app.</text>
      <text {...mono} x={248} y={168} fill={AMBER}>   my_tenant_ids()))</text>
      <text {...mono} x={248} y={182} fill={AMBER}> and created_by =</text>
      <text {...mono} x={248} y={196} fill={AMBER}>  (select auth.uid())</text>
      <text {...mono} x={248} y={210} fill={AMBER}>)</text>
      <g className={CC.rise} style={cue(0.1)}><text {...mono} x={248} y={230} fill={GREEN}>$0 = {'{B}'}</text></g>
      <g className={CC.fade} style={cue(1.35)}><text {...caption} x={248} y={288} fill={ROSE}>A not in {'{B}'}: raise 42501</text></g>
      <g className={CC.fade} style={cue(3.5)}><text {...caption} x={248} y={302} fill={GREEN}>B in {'{B}'}: row written</text></g>

      <Edge d="M188 109H232" opacity={0.7} />
      <g className={CC.pop} style={cue(1.2)}>
        <path d="M325 105L331 111M331 105L325 111" stroke={ROSE} strokeWidth={1.5} strokeLinecap="round" />
        <text {...mono} x={338} y={112.5} fill={ROSE}>42501</text>
      </g>
      <Token d="M188 109H274" at={0.5} t={0.5} tone={ROSE} />
      <Ping cx={274} cy={109} r={6} at={1.0} tone={ROSE} />

      <Edge d="M188 239H232" opacity={0.7} />
      <Edge uid={uid} d={`M408 239C424 239 424 ${yNew} 440 ${yNew}`} opacity={0.7} />
      <Token d="M188 239H274" at={2.6} t={0.5} tone={GREEN} />
      <Token d={`M274 239H408C424 239 424 ${yNew} 440 ${yNew}`} at={3.65} t={0.8} tone={GREEN} />

      <Panel x={440} y={56} w={160} h={256} />
      <text {...caption} x={452} y={72}>projects, tenant B rows</text>
      <Row x={452} y={rowY(0)} w={136} tenant="B" name="globex one" tone={GREEN} />
      <Row x={452} y={rowY(1)} w={136} tenant="B" name="globex two" tone={GREEN} />
      <Row x={452} y={rowY(2)} w={136} tenant="B" name="globex three" tone={GREEN} />
      <Row x={452} y={rowY(3)} w={136} tenant="B" name="ours" tone={GREEN} className={CC.rise} style={cue(4.55)} />
      <Ping cx={440} cy={yNew} r={6} at={4.45} tone={GREEN} />
      <g className={CC.fade} style={cue(4.8)}><text {...caption} x={452} y={rowY(4) + 12} fill={GREEN}>new row committed</text></g>
      <text {...caption} x={452} y={rowY(5) + 12} fill={TEXT_MUTED}>no row for 'smuggled':</text>
      <text {...caption} x={452} y={rowY(5) + 26} fill={TEXT_MUTED}>the statement raised</text>
      <text {...caption} x={452} y={rowY(5) + 40} fill={TEXT_MUTED}>before the heap was touched</text>

      <Tag x={40} y={334} text="USING: rows you may see" />
      <Tag x={189} y={334} text="WITH CHECK: rows you may create" tone="accent" />
      <Tag x={383} y={334} text="42501 insufficient_privilege" tone="rose" />
    </CoverFrame>
  );
};

export const COVER: CoverComponent = Cover;

export const FIGURES: Record<string, CoverComponent> = {
  'postgres-rls-multi-tenant/policy-gate': PolicyGate,
  'postgres-rls-multi-tenant/initplan-vs-per-row': InitPlanVsPerRow,
  'postgres-rls-multi-tenant/with-check-write': WithCheckWrite,
};
