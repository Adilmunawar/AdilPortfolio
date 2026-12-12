/**
 * Where static images are served from. On Vercel, next.config.js points NEXT_PUBLIC_ASSET_BASE at jsDelivr's copy
 * of this public GitHub repo pinned to the deployed commit, so images cost no Vercel CDN requests or transfer
 * (Hobby limits) and cache forever. Locally and in previews without a commit it is '' and files come from public/.
 */
export const ASSET_BASE = process.env.NEXT_PUBLIC_ASSET_BASE ?? '';

/** Absolute URL for a file in public/ (paths that are already absolute URLs pass through). */
export const asset = (p: string) => (p.startsWith('/') && !p.startsWith('//') ? ASSET_BASE + p : p);
