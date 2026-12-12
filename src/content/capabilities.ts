import { asset } from '@/lib/asset';
/**
 * Content for the Capabilities architecture, the ten-band stack, the Toolkit and the Services sections.
 * Public wording rules apply: no data-source or model-architecture names (see docs and the wording memory).
 */

export type ArchIcon = 'sat' | 'field' | 'doc' | 'api' | 'eo' | 'ml' | 'ag' | 'inf' | 'ent';
export type ArchNode = { id: ArchIcon; title: string; sub: string };

/** SVG path markup for the 24x24 line icons used by the architecture nodes. */
export const ARCH_ICON: Record<ArchIcon, string> = {
  // satellite: body, two solar panels, antenna and downlink arcs
  sat: '<g transform="rotate(-45 12 12)"><rect x="10" y="9.5" width="4" height="5" rx="1"/><rect x="2.5" y="10" width="6" height="4" rx=".6"/><rect x="15.5" y="10" width="6" height="4" rx=".6"/><path d="M5.5 10v4M18.5 10v4M8.5 12H10M14 12h1.5M12 14.5v2.5"/></g><path d="M4.5 17.5a3.5 3.5 0 0 0 2 2M2.8 16.8a6 6 0 0 0 4.4 4.4"/>',
  // field and survey data: parcel map with a GPS pin
  field: '<path d="M3 7l5-2 5 2 5-2v5.5"/><path d="M3 7v12l5-2 4.5 1.8M8 5v12"/><path d="M17.5 21s-3.5-3.1-3.5-5.5a3.5 3.5 0 0 1 7 0c0 2.4-3.5 5.5-3.5 5.5z"/><circle cx="17.5" cy="15.5" r="1"/>',
  // documents and records: stacked scanned pages
  doc: '<path d="M8.5 3H15l4 4v10.5a2 2 0 0 1-2 2H8.5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14.5 3v4.5H19"/><path d="M4 7v12.5A2.5 2.5 0 0 0 6.5 22H15"/><path d="M9.5 12h6M9.5 15.5h4"/>',
  // systems and APIs: app window with code brackets
  api: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18"/><circle cx="6" cy="6.3" r=".4"/><path d="M10 12.5l-2.2 2.2L10 17M14 12.5l2.2 2.2L14 17"/>',
  // Earth observation AI: globe with an orbit and a satellite on it
  eo: '<circle cx="12" cy="12" r="6"/><path d="M6 12h12M12 6c2 1.9 2 10.1 0 12M12 6c-2 1.9-2 10.1 0 12"/><ellipse cx="12" cy="12" rx="10.5" ry="3.8" transform="rotate(-28 12 12)"/><circle cx="20.3" cy="7.7" r="1.2" fill="currentColor" stroke="none"/>',
  // production ML platforms: a small neural network
  ml: '<circle cx="5" cy="7" r="1.8"/><circle cx="5" cy="17" r="1.8"/><circle cx="12" cy="4.8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19.2" r="1.8"/><circle cx="19" cy="12" r="1.8"/><path d="M6.7 6.3l3.6-1M6.7 7.9l3.7 3M6.7 16.1l3.7-3M6.7 17.7l3.6 1M13.6 5.8l4 4.8M13.8 12h3.4M13.6 18.2l4-4.8"/>',
  // agentic AI: an agent with a signal antenna
  ag: '<rect x="4.5" y="8" width="15" height="11" rx="3.2"/><path d="M12 8V5.2"/><circle cx="12" cy="4" r="1.2"/><circle cx="9.3" cy="12.8" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.8" r="1.1" fill="currentColor" stroke="none"/><path d="M9.5 16h5M2.5 12v3M21.5 12v3"/>',
  // sovereign infrastructure: two server units with status lights
  inf: '<rect x="3.5" y="3.5" width="17" height="7" rx="2"/><rect x="3.5" y="13.5" width="17" height="7" rx="2"/><path d="M7 7h.01M7 17h.01M10 7h.01M10 17h.01M13.5 7h3.5M13.5 17h3.5"/>',
  // enterprise software: dashboard with a sidebar and a trend line
  ent: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 8.5h18M8.5 8.5V20"/><path d="M11.5 16.5l2.2-2.6 2.1 1.6 2.7-3.6"/>',
};

export const capabilities = {
  num: '05',
  label: 'Capabilities',
  headline: [{ text: 'Five disciplines,' }, { text: 'one operating', em: true }, { text: 'system.', em: true }],
  lede: 'One architecture, run by one team: data comes in, models and agents turn it into decisions, and owned platforms put those decisions in front of people. Pick a discipline to trace its path into the work.',
  inputs: [
    { id: 'sat', title: 'Satellite imagery', sub: '1 m, ten bands, any date' },
    { id: 'field', title: 'Field and survey data', sub: 'Parcels, GPS, mill records' },
    { id: 'doc', title: 'Documents and records', sub: 'Scans, registers, archives' },
    { id: 'api', title: 'Systems and APIs', sub: 'ERPs, apps, sensors' },
  ] as ArchNode[],
  intelligence: [
    { id: 'eo', title: 'Earth observation AI', sub: 'Imagery to maps people trust' },
    { id: 'ml', title: 'Production ML platforms', sub: 'Models that run every week' },
    { id: 'ag', title: 'Agentic AI and MCP', sub: 'Agents with permissions and audit' },
  ] as ArchNode[],
  platform: [
    { id: 'inf', title: 'Sovereign infrastructure', sub: 'Owned hardware, GitOps delivery' },
    { id: 'ent', title: 'Enterprise software', sub: 'Portals, apps and dashboards at scale' },
  ] as ArchNode[],
  lead: { kicker: 'Led end to end by', title: 'Head of AI', sub: 'AOS Group · Zaraat Dost · NovaScope' },
  /** Delivered work; `via` lists the intelligence/platform nodes each one draws on. */
  delivered: [
    { title: 'NovaScope', via: ['eo', 'ml', 'inf'] },
    { title: 'Sugarcane and harvest monitoring', via: ['eo', 'ml'] },
    { title: 'Field-boundary digitization', via: ['eo', 'ml'] },
    { title: 'QGIS MCP', via: ['eo', 'ag'] },
    { title: 'Zenith assistant', via: ['ag', 'ml'] },
    { title: 'Enterprise RAG', via: ['ag', 'ml', 'ent'] },
    { title: 'ARGUS private cloud', via: ['inf'] },
    { title: 'LAMIS, Government of Sindh', via: ['ent', 'inf'] },
    { title: 'AdiARC records suite', via: ['ent', 'ag'] },
    { title: 'Client platforms and dashboards', via: ['ent'] },
  ] as { title: string; via: ArchIcon[] }[],
  /** Input → intelligence → platform wiring. Delivered items are wired from their `via` lists. */
  edges: [['sat', 'eo'], ['sat', 'ml'], ['field', 'eo'], ['field', 'ml'], ['doc', 'ag'], ['doc', 'ent'], ['api', 'ent'], ['api', 'ag'], ['api', 'inf'],
    ['eo', 'inf'], ['ml', 'inf'], ['ml', 'ent'], ['ag', 'ent'], ['ag', 'inf']] as [ArchIcon, ArchIcon][],
};

/** Ten-band stack: one scene, every layer. Order is top of the list first; the stack renders it bottom-up. */
export const bands = {
  label: 'NovaScope · 1 metre, ten bands',
  lede: 'Each NovaScope image carries ten spectral bands at one metre. The same fields read as visible light, red edge, near and shortwave infrared, and as the indices built from them.',
  caption: 'Fields and a village in Sindh, Pakistan · 1 m · indices calculated from the delivered bands',
  defaultTag: '1 m · 10 bands',
  layers: [
    { k: 'tci', name: 'True colour', kind: 'composite', swatch: '#C9B79A', desc: 'The scene as the eye sees it: fields, roads, canals and homes at one metre.' },
    { k: 'blue', name: 'Blue', kind: 'visible', swatch: '#8CB4FF', desc: 'Haze, water and built surfaces stand apart; the first band to scatter in the air.' },
    { k: 'green', name: 'Green', kind: 'visible', swatch: '#96EBAA', desc: 'Peaks over healthy leaves and clear water, so canopy and channels read cleanly.' },
    { k: 'red', name: 'Red', kind: 'visible', swatch: '#FFA096', desc: 'Absorbed by chlorophyll, so bare soil and stubble glow while crops stay dark.' },
    { k: 'rededge', name: 'Red edge', kind: 'composite', swatch: '#E06C5A', desc: 'Shifts before a crop looks stressed, an early signal for field teams.' },
    { k: 'nir', name: 'Near infrared', kind: 'composite', swatch: '#D9475B', desc: 'Healthy canopy reflects strongly, so living vegetation shines in this layer.' },
    { k: 'swir', name: 'Shortwave infrared', kind: 'composite', swatch: '#4FB06A', desc: 'Reads moisture in soil and leaves, separating irrigated from dry ground.' },
    { k: 'ndvi', name: 'NDVI', kind: 'vegetation', swatch: '#3BAA5C', desc: 'Vegetation density for every parcel, from bare soil to full canopy.' },
    { k: 'ndre', name: 'NDRE', kind: 'crop vigour', swatch: '#7CC46A', desc: 'Crop vigour that keeps working in dense canopies where NDVI saturates.' },
    { k: 'ndmi', name: 'NDMI', kind: 'moisture', swatch: '#3D9BB5', desc: 'Water held in the plant, a direct read on irrigation and drought stress.' },
    { k: 'mndwi', name: 'MNDWI', kind: 'water', swatch: '#9CC3F0', desc: 'Open water separated sharply from wet soil, canals and flooded fields.' },
  ],
};

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
/** Logos that are near-black; marked `inv` like the original site (no inversion is applied on the light theme). */
const INVERT = new Set(['nextjs', 'github', 'express', 'vercel', 'amazonwebservices']);
const logo = (name: string, alt: string, variant = 'original') => ({ src: `${DEVICON}/${name}/${name}-${variant}.svg`, alt, inv: INVERT.has(name) });

export type ToolLogo = ReturnType<typeof logo>;
export type ToolRow = { title: string; dir: 'left' | 'right'; logos?: ToolLogo[]; names?: string[] };

/** Toolkit: alternating rows that drift left and right, as on the original site. Logos load from the devicon CDN. */
export const toolkit = {
  label: 'Toolkit',
  lede: 'The tools behind the work, from models and geodata to the platforms and cloud around them.',
  rows: [
    { title: 'Frontend', dir: 'left', logos: [logo('react', 'React'), logo('nextjs', 'Next.js'), logo('typescript', 'TypeScript'), logo('javascript', 'JavaScript'), logo('tailwindcss', 'Tailwind'), logo('vitejs', 'Vite'), logo('vuejs', 'Vue.js')] },
    { title: 'Backend and data', dir: 'right', logos: [logo('nodejs', 'Node.js'), logo('python', 'Python'), logo('fastapi', 'FastAPI'), logo('express', 'Express'), logo('dotnetcore', '.NET'), logo('csharp', 'C#'), logo('azuresqldatabase', 'SQL'), logo('postgresql', 'PostgreSQL'), logo('firebase', 'Firebase'), logo('supabase', 'Supabase'), logo('redis', 'Redis')] },
    { title: 'Machine learning', dir: 'left', logos: [logo('pytorch', 'PyTorch'), logo('tensorflow', 'TensorFlow'), logo('keras', 'Keras'), logo('scikitlearn', 'scikit-learn'), logo('huggingface', 'Hugging Face'), logo('opencv', 'OpenCV'), logo('pandas', 'pandas'), logo('numpy', 'NumPy'), logo('matplotlib', 'Matplotlib'), logo('jupyter', 'Jupyter'), logo('googlecolab', 'Colab'), logo('anaconda', 'Anaconda')] },
    { title: 'Cloud and tooling', dir: 'right', logos: [logo('amazonwebservices', 'AWS'), logo('googlecloud', 'Google Cloud'), logo('azure', 'Azure'), logo('vercel', 'Vercel'), logo('docker', 'Docker'), logo('kubernetes', 'Kubernetes'), logo('linux', 'Linux'), logo('nginx', 'Nginx'), logo('githubactions', 'GitHub Actions'), logo('git', 'Git'), logo('github', 'GitHub'), logo('gitlab', 'GitLab'), logo('postman', 'Postman'), logo('vscode', 'VS Code'), { src: asset('/p/logos/obsidian.svg'), alt: 'Obsidian', inv: false }, logo('figma', 'Figma')] },
    { title: 'AI, agents and geodata', dir: 'left', names: ['LangChain', 'MCP servers', 'RAG pipelines', 'pgvector', 'Claude API', 'Gemini', 'PostGIS', 'GDAL', 'Rasterio', 'GeoPandas', 'Shapely', 'QGIS', 'Google Earth Engine', 'xarray', 'MLflow', 'ONNX Runtime', 'XGBoost', 'Airflow', 'Zod', 'Framer Motion'] },
  ] as ToolRow[],
};

export type Glyph = 'eo' | 'rag' | 'prod' | 'data';

export const servicesSection = {
  num: '06',
  label: 'How we work together',
  headline: [{ text: 'From the first' }, { text: 'data decision' }, { text: 'to delivery.', em: true }],
  lede: 'Advisory and delivery for teams that need imagery, models and platforms to work in production, not in a demo.',
  items: [
    { glyph: 'eo' as Glyph, title: 'Earth observation AI', chips: ['Field and crop maps', 'Change monitoring', 'Evaluation reports'],
      stack: ['PyTorch', 'Rasterio', 'GDAL', 'GeoPandas', 'Earth Engine', 'MLflow'], engagement: 'Fixed-scope model build or monthly retainer.',
      text: 'Field, crop and site maps from satellite imagery, delivered as models your team can run, with an honest evaluation on ground it has never seen.' },
    { glyph: 'rag' as Glyph, title: 'RAG and agentic systems', chips: ['Grounded answers', 'MCP tool servers', 'Audit trails'],
      stack: ['LangChain', 'pgvector', 'MCP', 'Claude API', 'Gemini', 'Redis'], engagement: 'Fixed-scope build or monthly retainer.',
      text: 'Language-model systems grounded in your own documents and internal APIs, built to cite sources and to say when they do not know.' },
    { glyph: 'prod' as Glyph, title: 'Platforms and products', chips: ['Role-based portals', 'Offline-first mobile', 'Dashboards'],
      stack: ['Next.js', 'TypeScript', 'React', 'Supabase', 'PostgreSQL', '.NET'], engagement: 'Fixed-scope build or ongoing product work.',
      text: 'Web and mobile platforms that put models and maps in front of the people who need them, from field staff to directors.' },
    { glyph: 'data' as Glyph, title: 'Data and cloud engineering', chips: ['Database tuning', 'Pipelines', 'Private cloud'],
      stack: ['Docker', 'FastAPI', 'PostGIS', 'Airflow', 'GDAL', 'Azure'], engagement: 'Fixed-scope pipeline or monthly retainer.',
      text: 'Pipelines and databases that stay fast under load, and infrastructure an organisation can own, from query plans to signed releases.' },
  ],
  steps: [
    { title: 'Discovery call', text: 'The problem, the data you already have and what a good result looks like.' },
    { title: 'Scoped proposal', text: 'Deliverables, assumptions and the engagement model, written down before work starts.' },
    { title: 'Weekly increments', text: 'Short cycles with something to review each week, so course corrections stay cheap.' },
    { title: 'Hand-over', text: 'Source, setup, run instructions and a walkthrough, so your team owns the result.' },
  ],
};
