import { asset } from '@/lib/asset';
/** Data for the NovaScope case study (/work/novascope), ported verbatim from design/hero-concepts/case-novascope.html. */

export const A = asset('/p/novascope/');

export type SceneKey = 'city' | 'ndre' | 'ndvi';
export const SCENES: Record<SceneKey, { orig: string; bicubic: string; top: string; cap: string }> = {
  city: { orig: 'city-10m', bicubic: 'city-bicubic', top: 'city-1m', cap: "One archive date, 15 Mar 2025, one 600 m window over the business district of Egypt's New Administrative Capital. Scroll or drag to reveal the 1 m product." },
  ndre: { orig: 'fields-ndre-10m', bicubic: 'fields-ndre-10m', top: 'fields-ndre-1m', cap: 'Red edge index over farmland, 16 Feb 2026, 800 m window. The bands outside the visible range are rebuilt too, so field-level stress becomes visible.' },
  ndvi: { orig: 'fields-ndvi-10m', bicubic: 'fields-ndvi-10m', top: 'fields-ndvi-1m', cap: 'NDVI over the same farmland, 16 Feb 2026, 800 m window. Field edges and within-field variation appear at 1 m.' },
};

/** [key, name, subtitle, description] */
export const LAYERS: [string, string, string, string][] = [
  ['tci', 'True colour', 'Visible red, green, blue', 'What the eye sees: layout, roads, buildings and bare ground.'],
  ['rededge', 'Red edge', 'Three narrow bands', 'Sensitive to chlorophyll: early crop stress shows here before it shows in colour.'],
  ['nir', 'Near infrared', 'Healthy leaves reflect strongly', 'Vigorous vegetation glows; open water turns dark.'],
  ['swir', 'Shortwave infrared', 'Two long-wave bands', 'Moisture, soil, rock and burn scars separate where true colour shows only brown.'],
  ['ndvi', 'NDVI', 'Near infrared against red', 'Green biomass, field by field.'],
  ['ndre', 'NDRE', 'Near infrared against red edge', 'Canopy chlorophyll in dense crops, where NDVI saturates.'],
  ['ndmi', 'NDMI', 'Near infrared against shortwave', 'Moisture in vegetation and soil.'],
  ['mndwi', 'MNDWI', 'Green against shortwave', 'Open water, sharply separated from wet soil.'],
];

/** [key, name, country, commodity, date, window] */
export const MINES: [string, string, string, string, string, string][] = [
  ['escondida', 'Escondida', 'Chile', 'copper', '23 Nov 2026', '4.6 km'],
  ['kalgoorlie', 'Super Pit, Kalgoorlie', 'Australia', 'gold', '20 Nov 2026', '4.7 km'],
  ['oyu_tolgoi', 'Oyu Tolgoi', 'Mongolia', 'copper and gold', '9 Nov 2026', '4.7 km'],
  ['muruntau', 'Muruntau', 'Uzbekistan', 'gold', '15 Nov 2026', '4.7 km'],
  ['sishen', 'Sishen', 'South Africa', 'iron ore', '22 Nov 2026', '4.7 km'],
  ['jwaneng', 'Jwaneng', 'Botswana', 'diamonds', '7 Nov 2026', '4.7 km'],
];
export const MINE_VIEWS = ['tci', 'swir'] as const;
export type MineView = (typeof MINE_VIEWS)[number];
export const mineAlt = (i: number, v: MineView) => {
  const [, n, c, m] = MINES[i];
  return `${n}, ${c}, ${m}, ${v === 'tci' ? 'true colour' : 'shortwave infrared false colour'} on the 1 m grid`;
};
export const mineHud = (i: number, v: MineView) => {
  const [, n, c, m, d, w] = MINES[i];
  return {
    l1: `${n}, ${c}`,
    l2: `${m[0].toUpperCase() + m.slice(1)} · ${v === 'tci' ? 'true colour' : 'shortwave infrared'}`,
    r1: `${d} · ${w} window`,
    r2: '1 m grid',
  };
};

/** [year, hectares changed since October 2017] */
export const YEARS: [number, number | null][] = [[2017, null], [2018, 3.5], [2019, 3.6], [2020, 3.1], [2021, 3.4], [2022, 2.6], [2023, 37.9], [2024, 4.7], [2025, 11.4], [2026, 289.4]];
export const MAX_HA = 300;
export const yearLabel = (h: number | null) =>
  h == null ? 'Baseline, October 2017' : `${h.toLocaleString('en-GB', { minimumFractionDigits: 1 })} ha of ground changed since October 2017`;

export const OUT = [
  { k: 'Flood extent', t: 'The 2022 floods in Sindh, Pakistan', a: 'flood-2022-03-nir', b: 'flood-2022-09-water', la: 'Mar 2022 · near infrared', lb: 'Sep 2022 · water mask', n: '67.3 → 2,014.8', u: 'ha of water', p: 'Open water measured from the bands in one 5 km window, before the monsoon and at the peak on 30 Sep 2022.' },
  { k: 'Burn severity', t: 'Kangaroo Island, Australia', a: 'burn-2019-tci', b: 'burn-2020-severity', la: 'Oct 2019 · before', lb: 'Feb 2020 · severity', n: '2,578', u: 'ha burnt', p: 'Burnt area against the pre-fire date, 2,370.3 ha of it in the high-severity class. By March 2025 only 20.8 ha still read as burnt.' },
  { k: 'Reservoir growth', t: 'Grand Ethiopian Renaissance Dam', a: 'gerd-2019-tci', b: 'gerd-2025-water', la: 'Nov 2019', lb: 'Nov 2025 · water', n: '66.4 → 2,033.1', u: 'ha', p: 'Seven Novembers over one 5 km window of the reservoir, with water measured on each date.' },
  { k: 'Crop area', t: 'Guadalquivir rice, Andalusia', a: 'rice-2023-nir', b: 'rice-2025-crop', la: 'Aug 2023 · drought', lb: 'Aug 2025 · crop mask', n: '214.4 · 0 · 215.5', u: 'ha in 2019, 2023, 2025', p: 'Rice area each August: the 2023 drought left the paddies empty, and the crop returned in 2025.' },
  { k: 'Forest loss', t: 'Weda Bay, North Maluku', a: 'weda-2018-tci', b: 'weda-2026-loss', la: 'Sep 2018', lb: 'Mar 2026 · cleared', n: '258.3', u: 'ha cleared', p: 'Forest cleared since 2018 around a nickel industrial park, from a 1,347.4 ha forest baseline in the window.' },
];
