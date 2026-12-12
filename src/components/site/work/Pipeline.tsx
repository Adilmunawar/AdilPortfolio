/* eslint-disable @next/next/no-img-element -- layered, absolutely positioned panel art; every <img> carries width/height so nothing shifts */
/**
 * Crop pipeline sequence for the sugarcane panel in #work: one window taken from raw imagery to a crop map.
 * 01 Imagery, 02 Scan (a sweep crosses the window and the detected bund lines appear in its wake, over a tile grid),
 * 03 Boundaries (lines turn into closed white parcels, roads, canal and settlements draw in), 04 Crop classes (class
 * fills wipe in under the boundaries), 05 Sugarcane (the cane parcels alone).
 *
 * Server component: static HTML, the boundary data never reaches a client bundle. ../fx/work.ts only sets the stage
 * (data-st plus s2..s5 classes); every motion is a CSS transition or keyframe in src/app/css/work.css, on transform
 * and opacity, except the short stroke draw of the dozen frame paths. Images and SVG share one 1400 px square frame
 * (object-fit: cover and preserveAspectRatio slice), so the layers stay registered at any panel shape.
 */
import type { CSSProperties } from 'react';
import { cropLayers, cropLegend, pipelineStages, pipelineDefault } from '@/content/work';
import { VB, BUNDS, CANAL, ROADS, BLOCKS } from './parcels';

const css = (v: Record<string, string | number>) => v as CSSProperties;
const layer = (k: string) => cropLayers.find((l) => l.key === k)!.img;
const pad = (n: number) => String(n).padStart(2, '0');
/** Processing tiles, 8 by 8 over the window, registered with the imagery. */
const TILE = VB / 8;
const TILES = Array.from({ length: 7 }, (_, i) => (i + 1) * TILE).map((v) => `M${v} 0V${VB}M0 ${v}H${VB}`).join('');
const stepCls = (i: number, st: number) => (i + 1 === st ? 'on' : i + 1 < st ? 'past' : undefined);

export default function Pipeline() {
  const base = layer('img'), crops = layer('crops'), cane = layer('cane');
  const n = pipelineStages.length;
  const st = pipelineDefault;
  const on = (s: number) => Array.from({ length: n - 1 }, (_, i) => i + 2).filter((k) => k <= s).map((k) => `s${k}`).join(' ');
  const svg = { viewBox: `0 0 ${VB} ${VB}`, preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true } as const;
  return (
    <div className={`sw-media sw-seq ${on(st)}`} data-st={st}>
      <div className="sq-world">
        <img className="sq-base" src={base.src} width={base.w} height={base.h} alt={base.alt} loading="lazy" decoding="async" />
        {/* 02: the scan's wake, revealed by a transform-only wipe (wrapper and counter-translated inner). */}
        <div className="sq-wipe sq-scan">
          <div className="sq-in">
            <i className="sq-tint" />
            <svg className="sq-svg" {...svg}>
              <defs><path id="sq-bunds" d={BUNDS} /></defs>
              <path className="sq-tiles" d={TILES} />
              <use href="#sq-bunds" className="sq-det" />
            </svg>
          </div>
        </div>
        {/* 04 and 05: class fills wipe in from the top, under the boundaries. */}
        <div className="sq-wipe sq-cls">
          <div className="sq-in">
            <img src={crops.src} width={crops.w} height={crops.h} alt={crops.alt} loading="lazy" decoding="async" />
            <img className="sq-cane" src={cane.src} width={cane.w} height={cane.h} alt={cane.alt} loading="lazy" decoding="async" />
          </div>
        </div>
        {/* 03: closed parcels and the frame they close against. */}
        <svg className="sq-svg sq-vec" {...svg}>
          <path className="sq-canal" d={CANAL} />
          {ROADS.map((r, i) => (
            <path key={r.d} className="sq-road" d={r.d} pathLength={1} style={css({ strokeWidth: r.w, '--d': `${(i * 0.06).toFixed(2)}s` })} />
          ))}
          {BLOCKS.map((d, i) => (
            <path key={d} className="sq-blk" d={d} pathLength={1} style={css({ '--d': `${(0.35 + i * 0.08).toFixed(2)}s` })} />
          ))}
          <use href="#sq-bunds" className="sq-par" />
        </svg>
      </div>
      <span className="sw-realcap">Illustrative sample · hand-labelled</span>
      <div className="sq-ctl">
        <p className="sq-read mono" aria-hidden="true">
          <i className="sq-dot" />
          <span className="sq-labs">
            {pipelineStages.map((s, i) => <span key={s.label} data-s={i + 1} className={stepCls(i, st)}><b>{pad(i + 1)}</b>{s.label}</span>)}
          </span>
        </p>
        <div className="sq-segs" role="group" aria-label="Pipeline stage">
          {pipelineStages.map((s, i) => (
            <button key={s.label} type="button" data-s={i + 1} className={stepCls(i, st)} aria-label={`${pad(i + 1)} ${s.label}`} aria-pressed={i + 1 === st}><i /></button>
          ))}
        </div>
      </div>
      <ul className="sq-leg mono">
        {cropLegend.map((c) => (
          <li key={c.name} className={c.name === 'Sugarcane' ? 'cane' : undefined} style={css({ '--c': c.color })}><i />{c.name}<b>{c.acres.toFixed(1)} ac</b></li>
        ))}
      </ul>
    </div>
  );
}
