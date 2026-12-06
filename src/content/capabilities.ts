/**
 * Content for the Capabilities architecture, the ten-band stack, the Toolkit and the Services sections.
 * Public wording rules apply: no data-source or model-architecture names (see docs and the wording memory).
 */

export type ArchIcon = 'sat' | 'field' | 'doc' | 'api' | 'eo' | 'ml' | 'ag' | 'inf' | 'ent';
export type ArchNode = { id: ArchIcon; title: string; sub: string };

/** SVG path markup for the 24x24 line icons used by the architecture nodes. */
export const ARCH_ICON: Record<ArchIcon, string> = {
  sat: '<path d="M4 20l5-5M13 4l7 7-4 4-7-7zM9 9l-3 3 6 6 3-3"/>',
  field: '<path d="M3 7l6-3 6 3 6-3v13l-6 3-6-3-6 3z"/><path d="M9 4v13M15 7v13"/>',
  doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
  api: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 6l-2 12"/>',
  eo: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>',
  ml: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 1v4M15 1v4M9 19v4M15 19v4M1 9h4M1 15h4M19 9h4M19 15h4"/>',
  ag: '<circle cx="12" cy="8" r="3"/><path d="M6 20a6 6 0 0 1 12 0M4 11l2 1M20 11l-2 1"/>',
  inf: '<rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/>',
  ent: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 9h18M8 21h8"/>',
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
    { title: 'Cloud and tooling', dir: 'right', logos: [logo('amazonwebservices', 'AWS'), logo('googlecloud', 'Google Cloud'), logo('azure', 'Azure'), logo('vercel', 'Vercel'), logo('docker', 'Docker'), logo('kubernetes', 'Kubernetes'), logo('linux', 'Linux'), logo('nginx', 'Nginx'), logo('githubactions', 'GitHub Actions'), logo('git', 'Git'), logo('github', 'GitHub'), logo('postman', 'Postman'), logo('vscode', 'VS Code'), logo('figma', 'Figma')] },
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
