import { asset } from '@/lib/asset';
/* eslint-disable @next/next/no-img-element */
import gh from '@/lib/github-contributions.json';
import lc from '@/lib/leetcode-stats.json';

/** Figures come from the JSON files the GitHub Actions refresh, so the band never drifts from the source. */
const fmt = (n: number) => n.toLocaleString('en-US');
const ghYear = (gh.contributions as { count: number }[]).reduce((a, d) => a + d.count, 0);
const acc = (Math.round(lc.acceptanceRate * 10) / 10).toFixed(1);

/**
 * Odometer figure, fully server rendered. The number itself is the only DOM text (visually hidden, so crawlers,
 * reader mode and find-in-page see "21,400"); the visible digits are pseudo-elements. Each digit column is sized by
 * its final digit (::before, hidden) and holds a clipped strip of 0 to 9 twice (::after) that CSS rolls to the
 * digit when the band is revealed (core.ts adds .in): leading digit least, trailing digits through a full turn.
 * No JavaScript. Styles in src/app/css/motion-home-a.css.
 */
function Odo({ value }: { value: number }) {
  const text = fmt(value);
  let col = 0;
  return (
    <b className="odo">
      <span className="sr">{text}</span>
      <span className="odo-v" aria-hidden="true">
        {text.split('').map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i} className="odo-sep" data-d={ch} />;
          const n = Number(ch) + (col === 0 ? 0 : 10);
          const k = col++;
          return <span key={i} className="odo-c" data-d={ch} style={{ ['--n' as string]: n, ['--k' as string]: k }} />;
        })}
      </span>
    </b>
  );
}

export default function Stats() {
  return (
    <section className="band" id="stats" data-reveal aria-labelledby="band-h">
      <div className="band-bg" id="band-bg" aria-hidden="true"><img src={asset('/p/home/band-mine.webp')} alt="" width={1000} height={1000} loading="lazy" decoding="async" /></div>
      <svg className="gtrack" id="gtrack" viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path id="gt1" className="gt" pathLength={1} d="M-60 610 C 220 520, 420 250, 700 210 S 1180 330, 1500 90" />
        <path className="gt b" pathLength={1} d="M-60 470 C 260 420, 520 520, 820 430 S 1260 160, 1500 200" />
        <path className="gt c" pathLength={1} d="M-60 180 C 300 140, 560 300, 880 330 S 1300 520, 1500 640" />
        <g className="tick"><path d="M694 204h12M700 198v12" /><path d="M1094 283h12M1100 277v12" /><path d="M314 438h12M320 432v12" /></g>
        <g id="sat"><circle r="11" fill="none" stroke="rgba(255,255,255,.28)" /><circle r="3.5" fill="#fff" />
          <animateMotion dur="18s" repeatCount="indefinite" rotate="auto"><mpath href="#gt1" /></animateMotion></g>
      </svg>
      <div className="wrap">
        <h2 className="sr" id="band-h">Scale and evidence</h2>
        <div className="band-head mono"><span><b>Scale</b> · what runs today</span><span>Figures as of December 2026</span></div>
        <div className="bgrid">
          <div className="bmain rise">
            <div className="bnum"><Odo value={21400} /><small>km²</small></div>
            <p>Of sugar-mill catchments under weekly satellite monitoring, about 5.3 million acres read every week of the season.</p>
            <span className="src mono">Sugarcane and harvest monitoring · Zaraat Dost, AOS Group</span>
          </div>
          <div className="bside">
            <div className="bs rise d1"><div className="bnum"><Odo value={10} /><small>bands at 1 m</small></div><p>Every NovaScope product carries all ten spectral bands, for any date since 2017.</p><span className="src mono">NovaScope</span></div>
            <div className="bs rise d2"><div className="bnum"><Odo value={gh.totalContributions} /></div><p>GitHub contributions, {fmt(ghYear)} of them in the last 12 months.</p><span className="src mono">GitHub</span></div>
            <div className="bs rise d3"><div className="bnum"><Odo value={lc.totalSolved} /></div><p>LeetCode problems solved, at an {acc}% acceptance rate.</p><span className="src mono">LeetCode</span></div>
            <div className="bs rise d4"><div className="bnum"><Odo value={120} /><small>+ GIS tools</small></div><p>GIS operations an AI assistant can run inside QGIS, from loading layers to spatial analysis, with every action approved and logged.</p><span className="src mono">QGIS MCP · open source</span></div>
          </div>
        </div>
        <div className="band-foot mono"><span>Background: 1 m NovaScope imagery, Chuquicamata, Chile</span><span>Real figures only, sourced from the systems themselves</span></div>
      </div>
    </section>
  );
}
