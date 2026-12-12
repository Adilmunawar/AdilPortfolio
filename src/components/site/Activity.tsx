import gh from '@/lib/github-contributions.json';
import lc from '@/lib/leetcode-stats.json';

/**
 * Live activity: GitHub and LeetCode panels. Every figure, cell and path is derived here at build time from
 * the JSON files the scheduled GitHub Actions refresh, so the HTML is complete without JavaScript and never
 * drifts from the source. Motion (diagonal cell cascade, sparkline wipe, ring, bars) runs off the .in class core.ts
 * adds on reveal; the styles live in src/app/css/motion-home-a.css.
 */

const fmt = (n: number) => n.toLocaleString('en-US');
const pct = (a: number, b: number) => (b ? (a / b) * 100 : 0);

/* ---------- GitHub ---------- */
const days = gh.contributions as { date: string; count: number }[];
const counts = days.map((d) => d.count);
const start = new Date(`${days[0]?.date ?? '2025-01-01'}T00:00:00Z`);
const dayOf = (i: number) => new Date(start.getTime() + i * 864e5);
const level = (c: number) => (c === 0 ? 0 : c <= 5 ? 1 : c <= 15 ? 2 : c <= 40 ? 3 : 4);
const lead = start.getUTCDay();
const cols = Math.ceil((lead + counts.length) / 7);
const shortDay = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' });
const monthYear = (d: Date) => d.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' });

const sum12 = counts.reduce((a, b) => a + b, 0);
const active = counts.filter((c) => c > 0).length;
const best = counts.length ? Math.max(...counts) : 0;
const streak = counts.reduce<[number, number]>(([max, run], c) => { const r = c > 0 ? run + 1 : 0; return [Math.max(max, r), r]; }, [0, 0])[0];
const tiles: [number, string][] = [[sum12, 'in the last 12 months'], [active, 'active days'], [streak, 'day longest streak'], [best, 'on the busiest day']];

const weeks = Array.from({ length: cols }, (_, c) => {
  let s = 0;
  for (let d = 0; d < 7; d++) s += counts[c * 7 + d - lead] ?? 0;
  return s;
});
const SW = 530, SH = 64;
const peak = Math.max(1, ...weeks);
/** Peak week marker, placed on the real sparkline point (the svg is 64px tall at every width). */
const peakAt = Math.max(0, weeks.indexOf(peak));
const peakX = weeks.length > 1 ? (peakAt / (weeks.length - 1)) * 100 : 0;
const peakY = SH - 4 - (SH - 10);
/** Heatmap cascade: cells light along the diagonal (week + weekday), the whole wave inside about a second. */
const STEP = 0.95 / Math.max(1, cols + 5);
const sparkLine = weeks
  .map((v, i) => `${i ? 'L' : 'M'}${(i * (SW / Math.max(1, weeks.length - 1))).toFixed(1)} ${(SH - 4 - (v / peak) * (SH - 10)).toFixed(1)}`)
  .join(' ');

/* ---------- LeetCode ---------- */
const DIFF = [
  { name: 'Easy', solved: lc.easy.solved, total: lc.easy.total, color: '#9DBBFF' },
  { name: 'Medium', solved: lc.medium.solved, total: lc.medium.total, color: '#1F5EFF' },
  { name: 'Hard', solved: lc.hard.solved, total: lc.hard.total, color: '#0B2A7A' },
];
const R = 58, C = 2 * Math.PI * R, GAP = 4, AVAIL = C - GAP * DIFF.length;
let offset = 0;
const segments = DIFF.map((d) => {
  const len = (AVAIL * d.solved) / Math.max(1, lc.totalSolved);
  const seg = { color: d.color, len, off: offset };
  offset += len + GAP;
  return seg;
});
const acc = (Math.round(lc.acceptanceRate * 10) / 10).toFixed(1);

export default function Activity() {
  return (
    <section className="sec" id="activity" style={{ paddingTop: 'clamp(64px,8vw,110px)' }}>
      <div className="wrap">
        <div className="sec-head" data-reveal>
          <span className="secnum" aria-hidden="true">01</span>
          <h2 className="h2 lines"><span className="ln"><span>Shipping,</span></span><span className="ln"><span><em>every week.</em></span></span></h2>
          <p className="sec-lede rise d2">Public code and daily problem solving, read from live data.</p>
        </div>
        <div className="proof">
          <div className="panel" data-reveal>
            <h3>GitHub activity <span className="mono">Last 12 months</span></h3>
            <div className="ghbig">
              <div className="total"><b data-count={gh.totalContributions}>{fmt(gh.totalContributions)}</b><span>total contributions</span></div>
              <div className="tiles">
                {tiles.map(([v, l]) => <div className="tile" key={l}><strong data-count={v}>{fmt(v)}</strong><span>{l}</span></div>)}
              </div>
            </div>
            <div className="heat" id="heat" role="img" aria-label={`Contribution heatmap: ${fmt(sum12)} contributions on ${active} days, ${monthYear(dayOf(0))} to ${monthYear(dayOf(counts.length - 1))}`} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
              {Array.from({ length: cols * 7 }, (_, k) => {
                const i = k - lead, c = counts[i];
                const d = `${((Math.floor(k / 7) + (k % 7)) * STEP).toFixed(3)}s`;
                if (c === undefined) return <i key={k} className="x" />;
                return <i key={k} className={`l${level(c)}`} title={`${c} on ${shortDay(dayOf(i))}`} style={{ ['--d' as string]: d }} />;
              })}
            </div>
            <div className="hlegend mono">
              <span>{monthYear(dayOf(0))}</span>
              <span id="spark-peak">Peak week {fmt(peak)}</span>
              <span>{monthYear(dayOf(counts.length - 1))}</span>
            </div>
            <div className="act-spark" aria-hidden="true">
              <div className="act-clip"><div className="act-unclip">
                <svg className="spark" viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="none">
                  <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1F5EFF" stopOpacity=".18" /><stop offset="1" stopColor="#1F5EFF" stopOpacity="0" /></linearGradient></defs>
                  <path d={`${sparkLine} L ${SW} ${SH} L 0 ${SH} Z`} fill="url(#sg)" />
                  <path d={sparkLine} fill="none" stroke="#1F5EFF" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                </svg>
              </div></div>
              <i className="act-pk" style={{ left: `${peakX.toFixed(2)}%`, top: `${peakY}px` }} />
            </div>
          </div>

          <div className="panel" data-reveal>
            <h3>LeetCode <span className="mono">Algorithms · data structures · SQL</span></h3>
            <div className="lc2">
              <div className="lc-top">
                <div className="lc-ring" aria-hidden="true">
                  <svg viewBox="0 0 140 140">
                    <circle cx="70" cy="70" r={R} fill="none" stroke="#EDF1F7" strokeWidth="12" />
                    <g>
                      {segments.map((s, i) => (
                        <circle key={s.color} className="lc-seg" cx="70" cy="70" r={R} fill="none" stroke={s.color} strokeWidth="12"
                          strokeDashoffset={(-s.off).toFixed(1)} transform="rotate(-90 70 70)"
                          style={{ ['--dl' as string]: s.len.toFixed(1), ['--i' as string]: i }} />
                      ))}
                    </g>
                  </svg>
                  <div className="lc-c"><b data-count={lc.totalSolved}>{fmt(lc.totalSolved)}</b><span>problems solved</span><em className="mono">{pct(lc.totalSolved, lc.totalQuestions).toFixed(0)}% of all</em></div>
                </div>
                <div className="lc-kpis">
                  <div className="lc-k hi"><b>{fmt(lc.hard.solved)}</b><span>Hard problems solved</span><em>{pct(lc.hard.solved, lc.hard.total).toFixed(0)}% of every hard problem on LeetCode</em></div>
                  <div className="lc-k"><b>{acc}%</b><span>Acceptance rate</span><i className="lc-acc"><b style={{ ['--w' as string]: `${acc}%` }} /></i></div>
                  <div className="lc-k"><b>#{fmt(lc.ranking)}</b><span>Global ranking</span></div>
                </div>
              </div>
              <p className="sr">{`${fmt(lc.totalSolved)} of ${fmt(lc.totalQuestions)} problems solved: ${DIFF.map((d) => `${d.name.toLowerCase()} ${fmt(d.solved)} of ${fmt(d.total)}`).join(', ')}.`}</p>
              <div className="lc-diff">
                {DIFF.map((d) => (
                  <div className="lc-d" key={d.name} style={{ ['--c' as string]: d.color }}>
                    <div className="lc-dh"><span><i />{d.name}</span><b>{fmt(d.solved)}<small> / {fmt(d.total)}</small></b></div>
                    <div className="lc-bar"><b style={{ ['--w' as string]: `${pct(d.solved, d.total).toFixed(1)}%` }} /></div>
                    <div className="lc-df mono"><span>{pct(d.solved, d.total).toFixed(0)}% of all {d.name.toLowerCase()}</span><span>{pct(d.solved, lc.totalSolved).toFixed(0)}% of my solved</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
