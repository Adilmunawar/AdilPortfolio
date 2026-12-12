/**
 * Server-side access to case studies and notes. Only items with `published: true` are ever listed, linked or built.
 * Home card copy (shorter than the article titles and excerpts) lives here, keyed by slug, in the order the home page shows it.
 */
import caseStudies from '@/lib/case-studies.json';
import notes from '@/lib/blog-data.json';

export type CaseStudy = (typeof caseStudies)[number];
export type Note = (typeof notes)[number];

export const publishedCases = (): CaseStudy[] => caseStudies.filter((c) => c.published);
export const publishedNotes = (): Note[] => notes.filter((n) => n.published);
export const getCase = (slug: string): CaseStudy | undefined => publishedCases().find((c) => c.slug === slug);
export const getNote = (slug: string): Note | undefined => publishedNotes().find((n) => n.slug === slug);

export const caseHref = (slug: string) => `/case-studies/${slug}`;
export const noteHref = (slug: string) => `/notes/${slug}`;

export function readingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** URL fragment for a heading: lower case, letters and digits joined by single hyphens. */
export function slugify(text: string): string {
  return text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
}

/** Hands out unique ids in document order ("lessons", "lessons-2"); one per render so ids match the TOC. */
export function slugger() {
  const seen = new Map<string, number>();
  return (text: string) => {
    const base = slugify(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
}

export interface Heading { depth: number; text: string; id: string }

/** ATX headings (## to ####, the levels Markdown.tsx gives ids) outside fenced code, inline marks stripped, ids from the same slugger the body uses. */
export function headingsOf(markdown: string): Heading[] {
  const slug = slugger();
  const out: Heading[] = [];
  let fence: string | null = null;
  for (const line of markdown.split('\n')) {
    const f = /^\s*(`{3,}|~{3,})/.exec(line);
    if (f) {
      if (!fence) fence = f[1][0];
      else if (f[1][0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    const m = /^(#{2,4})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const plain = m[2].replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
    // Marks become spaces for the id (the slug collapses them, as the rendered text does), and vanish for display.
    out.push({ depth: m[1].length, text: plain.replace(/\*\*|__|`|~~/g, '').trim(), id: slug(plain.replace(/[`*~]/g, ' ')) });
  }
  return out;
}

/** Plain text for meta descriptions: markdown marks stripped, at most ~158 characters, cut at a word. */
export function metaDescription(text: string): string {
  const clean = text.replace(/[`*_#>\[\]]/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= 158) return clean;
  const cut = clean.slice(0, 157);
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}

export interface CaseCard { slug: string; title: string; text: string; meta: string[]; featured?: boolean }
export interface NoteCard { slug: string; title: string; text: string; tags: string[] }

/** Home #cases: eight cards, the first two featured (prototype order). */
export const CASE_CARDS: CaseCard[] = [
  { slug: 'farm-digitisation-pipeline', featured: true, title: 'Farm digitisation and parcel mapping at district scale', text: 'Four disagreeing descriptions of the same fields, reconciled into one clean parcel layer that survey teams can trust.', meta: ['Earth observation', 'Pipeline'] },
  { slug: 'agentic-blueprint', featured: true, title: 'The agentic blueprint', text: 'Five patterns for AI systems that actually finish work: structured cognition, parallel workers, self-healing steps, permissions and an audit trail.', meta: ['Agentic AI', 'Field guide'] },
  { slug: 'crop-type-classification', title: 'Crop type classification at parcel level', text: 'Per-parcel crop maps from satellite imagery, ready for mills and field teams.', meta: ['Earth observation'] },
  { slug: 'model-serving-scheduled-inference', title: 'Serving imagery models on demand and on schedule', text: 'A parity gate on export, a warm inference service and scheduled jobs with bounded concurrency.', meta: ['Production ML'] },
  { slug: 'enterprise-rag-pipeline', title: 'An enterprise RAG pipeline that can say it does not know', text: 'Grounded answers over a private knowledge base, with refusal as a designed outcome.', meta: ['RAG'] },
  { slug: 'recruitment-engine', title: 'AdiGaze: an AI recruitment engine', text: 'Mixed-format resumes into structured, ranked candidate records that finish the batch even when a file fails.', meta: ['Product'] },
  { slug: 'supabase-sovereign', title: 'The Supabase sovereign', text: 'Keeping Postgres-backed backends fast and secure under serverless load.', meta: ['Backend'] },
  { slug: 'adinox-authenticator', title: 'AdiNox: a TOTP authenticator with a biometric gate', text: 'QR parsing, WebCrypto codes and an encrypted vault behind a face check.', meta: ['Security'] },
];

/** Home #notes: thirteen cards, first and last wide. */
export const NOTE_CARDS: NoteCard[] = [
  { slug: 'llm-inference-internals', title: 'What actually makes LLM inference fast', text: 'KV cache, batching and speculative decoding, and why decode is bound by memory bandwidth.', tags: ['LLM', 'Inference'] },
  { slug: 'tiled-inference-large-rasters', title: 'Tiled inference on large rasters without seams', text: 'Halos, overlap and Gaussian blending to run a field model over district-scale rasters.', tags: ['Raster', 'GIS'] },
  { slug: 'hnsw-vector-index-internals', title: 'Inside approximate nearest neighbour search', text: 'How the layered graph behind vector search trades recall for latency.', tags: ['Vector search'] },
  { slug: 'boundary-aware-losses', title: 'Boundary-aware losses for thin structures', text: 'Why pixel losses fail on one to two pixel boundaries, and what fixes it.', tags: ['Segmentation'] },
  { slug: 'gpu-memory-training-budget', title: 'Where the GPU memory goes', text: 'The memory budget of a training step, and how to fit a large model on one card.', tags: ['GPU', 'Training'] },
  { slug: 'mcp-tool-server-design', title: 'Designing MCP tool servers an agent can actually use', text: 'Schemas as the real prompt, idempotency keys and budgets after a week of real traffic.', tags: ['MCP', 'Agents'] },
  { slug: 'postgres-rls-multi-tenant', title: 'Row-level security done properly', text: 'Multi-tenant isolation in Postgres, and where tenant filters in application code leak.', tags: ['Postgres', 'Security'] },
  { slug: 'evaluating-rag-before-tuning', title: 'Build the RAG evaluation harness first', text: 'A golden set from real questions, retrieval metrics and their blind spots.', tags: ['RAG', 'Evaluation'] },
  { slug: 'streaming-llm-responses', title: 'Streaming model output without leaking resources', text: 'SSE, backpressure and cancellation in the route that powers Zenith.', tags: ['Streaming'] },
  { slug: 'totp-internals-authenticator', title: 'How a TOTP authenticator really works', text: 'From the QR code to an accepted six-digit code, and the mistakes that break it.', tags: ['Security'] },
  { slug: 'urlscan-recon', title: 'Recon for endpoints via URLScan', text: 'A methodology for authorised testers to find the hosts worth a human’s time.', tags: ['Security'] },
  { slug: 'public-wifi-attacks', title: 'How public WiFi attacks really work', text: 'Evil-twin access points and on-path interception, and the defences that hold.', tags: ['Security'] },
  { slug: 'game-economy-tampering', title: 'Securing in-game economies against tampering', text: 'Server-side authority and atomic transactions against forged value.', tags: ['Security'] },
];

/** Cards joined to their published item; a card whose item is unpublished or missing is dropped. */
export const homeCases = () =>
  CASE_CARDS.flatMap((card) => {
    const item = getCase(card.slug);
    return item ? [{ ...card, cover: item.cover }] : [];
  });
export const homeNotes = () =>
  NOTE_CARDS.flatMap((card) => {
    const item = getNote(card.slug);
    return item ? [{ ...card, cover: item.cover }] : [];
  });

/** For src/content/llms-entries.ts and the sitemap: published items only, in home-page order. */
export function articleEntries(): { cases: { title: string; href: string; summary: string }[]; notes: { title: string; href: string; summary: string }[] } {
  return {
    cases: homeCases().map((c) => ({ title: c.title, href: caseHref(c.slug), summary: c.text })),
    notes: homeNotes().map((n) => ({ title: n.title, href: noteHref(n.slug), summary: n.text })),
  };
}
