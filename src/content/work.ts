/**
 * Selected work: the stacked case panels on the home page (#work). Server-rendered from this data.
 * Real facts and real images only. Wording rules: no data-source or model-architecture names, no India
 * projects, crop work is "crop classification" (never time-series), no em or en dashes.
 */

export type Img = { src: string; w: number; h: number; alt: string };

export type WorkMedia =
  | { kind: 'photo'; img: Img; overlay?: 'hud'; liveChip?: string }
  | { kind: 'crops' }
  | { kind: 'reveal' }
  | { kind: 'gallery'; gallery: 'qgis' | 'lamis' }
  | { kind: 'records' }
  | { kind: 'clients' };

export type WorkItem = {
  slug: string;
  published: boolean;
  title: string;
  org: string;
  status: string;
  outcome: string;
  tags: string[];
  /** Internal path, external URL, or null for "Case study soon". */
  href: string | null;
  media: WorkMedia;
};

export const work: WorkItem[] = [
  {
    slug: 'novascope', published: true, title: 'NovaScope', org: 'NovaScope · AOS Tech', status: '2026 · Live',
    outcome: 'One metre, ten-band imagery for any place on Earth, any date since 2017.',
    tags: ['Super resolution', 'Earth observation', 'Product'], href: '/work/novascope',
    media: { kind: 'photo', img: { src: '/p/work2/novascope.webp', w: 720, h: 599, alt: 'NovaScope one-metre imagery of an open-pit mine' }, overlay: 'hud', liveChip: 'Live at novascope.uk' },
  },
  {
    slug: 'sugarcane-mapping', published: true, title: 'Sugarcane mapping and harvest monitoring', org: 'Zaraat Dost · AOS Group', status: '2026 · In production',
    outcome: 'Season-wide cane maps and a weekly harvest read across about 21,400 km² of mill catchments.',
    tags: ['Crop classification', 'Harvest', 'Mills'], href: null, media: { kind: 'crops' },
  },
  {
    slug: 'field-boundaries', published: true, title: 'Field-boundary digitization', org: 'Zaraat Dost · AOS Group', status: 'In development',
    outcome: 'Satellite imagery turned into closed, GIS-ready field parcels, replacing manual tracing.',
    tags: ['Segmentation', 'Vectorisation', 'GIS'], href: null, media: { kind: 'reveal' },
  },
  {
    slug: 'qgis-mcp', published: true, title: 'QGIS MCP', org: 'Open source', status: '2026 · Public',
    outcome: 'AI agents drive QGIS through a permission-gated MCP server with an audit log.',
    tags: ['Agentic AI', 'MCP', 'Open geodata'], href: 'https://github.com/Adilmunawar/QGIS_MCP', media: { kind: 'gallery', gallery: 'qgis' },
  },
  {
    slug: 'lamis', published: true, title: 'LAMIS for the Government of Sindh', org: 'Government of Sindh · AOS', status: 'In development',
    outcome: 'A whole department on one platform: staff portal, field app, public web and API, covering staff, stores, complaints, markets, fish traceability and disease surveillance.',
    tags: ['Public sector', 'Offline-first', 'Surveillance', 'Traceability'], href: '/software', media: { kind: 'gallery', gallery: 'lamis' },
  },
  {
    slug: 'plra-adiarc', published: true, title: 'PLRA land records and AdiARC', org: 'Punjab Land Records Authority · AOS', status: 'In production',
    outcome: 'The data layer behind the land record programme optimised: faster responses, lighter servers, and AdiARC with Pulse for bulk record upload.',
    tags: ['Data platform', 'Bulk upload', 'Performance'], href: '/software', media: { kind: 'records' },
  },
  {
    slug: 'client-services', published: true, title: 'Software and services for clients', org: 'Government, enterprise and international clients', status: 'Ongoing',
    outcome: 'Every layer of a system, delivered by one team: AI and remote sensing, agents, products, data, mobile, cloud, security and performance.',
    tags: ['Enterprise', 'Cloud', 'Security', 'UX'], href: '/software', media: { kind: 'clients' },
  },
];

/** Crop-layer panel: layers shown in order; the first is the always-visible base. */
export const cropLayers: { key: 'img' | 'parcels' | 'crops' | 'cane' | 'maize'; img: Img; tab: string }[] = [
  { key: 'img', tab: 'Imagery', img: { src: '/p/real/digitize-imagery.webp', w: 1400, h: 1400, alt: 'Satellite imagery of a 615 m farm window' } },
  { key: 'parcels', tab: 'Parcels', img: { src: '/p/real/digitize-hand.webp', w: 1400, h: 1400, alt: 'Hand-digitized field parcels' } },
  { key: 'crops', tab: 'All crops', img: { src: '/p/real/crops-sample.webp', w: 1400, h: 1400, alt: 'Sample crop map of every parcel' } },
  { key: 'cane', tab: 'Sugarcane', img: { src: '/p/real/crops-sugarcane.webp', w: 1400, h: 1400, alt: 'Sugarcane parcels highlighted' } },
  { key: 'maize', tab: 'Maize', img: { src: '/p/real/crops-maize.webp', w: 1400, h: 1400, alt: 'Maize parcels highlighted' } },
];
export const cropDefault = 'crops' as const;

/** Legend for the illustrative, hand-labelled sample (acres). */
export const cropLegend: { name: string; color: string; acres: number }[] = [
  { name: 'Sugarcane', color: '#1F5EFF', acres: 9.4 },
  { name: 'Maize', color: '#F5A524', acres: 12.0 },
  { name: 'Wheat', color: '#7BC67E', acres: 23.1 },
  { name: 'Fodder', color: '#2BB3A3', acres: 2.6 },
  { name: 'Orchard', color: '#2F6B3A', acres: 1.7 },
  { name: 'Fallow', color: '#CBD2DC', acres: 15.3 },
];

export const reveal = {
  base: { src: '/p/real/digitize-imagery.webp', w: 1400, h: 1400, alt: 'Satellite imagery of a 615 m farm window' },
  top: { src: '/p/real/digitize-hand.webp', w: 1400, h: 1400, alt: 'The same window digitized by hand into closed field parcels' },
  caption: 'Hand-digitized · 125 parcels',
};

export type Gallery = { dark: boolean; chips: string[]; caption: string; shots: (Img & { label: string })[] };

export const galleries: Record<'qgis' | 'lamis', Gallery> = {
  lamis: {
    dark: false, chips: [], caption: 'Director dashboard · demo data, names redacted',
    shots: [{ src: '/p/software/lamis/province.webp', w: 1366, h: 800, label: 'LAMIS · Director dashboard, province view', alt: 'LAMIS director dashboard, province view, with demo data and names redacted' }],
  },
  qgis: {
    dark: true, chips: ['QGIS plugin', 'MCP server', '120+ tools'], caption: 'Running in QGIS',
    shots: [
      { src: '/p/work2/qgis.webp', w: 661, h: 980, label: 'Data Explorer', alt: 'QGIS MCP Data Explorer panel' },
      { src: '/p/software/qgis/0_overview.webp', w: 661, h: 980, label: 'Area overview', alt: 'QGIS MCP area overview panel' },
      { src: '/p/software/qgis/1_fields.webp', w: 687, h: 980, label: 'Fields', alt: 'QGIS MCP fields panel' },
      { src: '/p/software/qgis/10_analysis.webp', w: 687, h: 782, label: 'Change detection and reports', alt: 'QGIS MCP change detection and report panel' },
      { src: '/p/software/qgis/11_3d.webp', w: 687, h: 782, label: '3D terrain', alt: 'QGIS MCP 3D terrain panel' },
      { src: '/p/software/qgis/12_sensors.webp', w: 687, h: 782, label: 'Sensors', alt: 'QGIS MCP sensors panel' },
    ],
  },
};

export const records = {
  background: { src: '/p/real/parcels-lines-dark.webp', w: 1200, h: 1200 },
  lookupPath: ['District', 'Tehsil', 'Mauza', 'Khewat'],
  rows: [62, 78, 54, 70],
  files: ['scan_batch_01', 'scan_batch_02', 'scan_batch_03', 'scan_batch_04'],
  caption: 'Product composition · no client data shown',
};

export type ServiceIcon = 'ml' | 'rag' | 'prod' | 'data' | 'mob' | 'ops' | 'sec' | 'perf';

export const serviceLines: { icon: ServiceIcon; title: string; text: string }[] = [
  { icon: 'ml', title: 'Machine learning and remote sensing', text: 'Field and crop maps, delivered as models you can run' },
  { icon: 'rag', title: 'RAG and agentic systems', text: 'Grounded answers, MCP tool servers, guardrails' },
  { icon: 'prod', title: 'Full-stack products', text: 'Web products, dashboards and internal tools' },
  { icon: 'data', title: 'Data and cloud engineering', text: 'Pipelines from raw imagery to queryable data' },
  { icon: 'mob', title: 'Mobile and offline apps', text: 'Field apps that work offline and sync later' },
  { icon: 'ops', title: 'Cloud and DevOps', text: 'Containers, CI and repeatable deploys' },
  { icon: 'sec', title: 'Security and access', text: 'Roles, audit trails and hardening' },
  { icon: 'perf', title: 'Databases and performance', text: 'Query tuning, lower latency and server load' },
];

export const deliveredFor = ['Punjab Land Records Authority', 'AdiARC and Pulse', 'Zaraat Dost mills platform', 'LAMIS, Government of Sindh', 'International recruitment marketplace'];
