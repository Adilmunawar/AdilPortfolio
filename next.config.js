// Images in public/ are served from jsDelivr's copy of this public GitHub repo, pinned to the commit Vercel is
// deploying: no Vercel CDN requests or transfer for images (Hobby limits), immutable caching, never stale.
// Override with ASSET_BASE; locally (no commit SHA) it stays '' and files come from public/.
const sha = process.env.VERCEL_GIT_COMMIT_SHA;
const ASSET_BASE = process.env.ASSET_BASE ?? (sha ? `https://cdn.jsdelivr.net/gh/adilmunawar/adilportfolio@${sha}/public` : '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_ASSET_BASE: ASSET_BASE },
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  poweredByHeader: false,
  compiler: {
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ['error'] } : false,
  },
  images: {
    // Serve every image as the static file it is: no Vercel Image Optimization transformations, cache reads or
    // cache writes (Hobby plan limits). Images are pre-compressed in the repo instead; run
    // scripts/compress-static-images.mjs after adding certificate scans or heavy badge SVGs.
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-DNS-Prefetch-Control', value: 'on' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'origin-when-cross-origin' }
          // Removed X-Frame-Options to allow framing if you want your site embedded in AI dashboards
        ]
      },
      {
        // Static artwork (site images, badges, certificates, avatars) rarely changes: browsers keep it for a day
        // and serve stale while revalidating, and the CDN caches it, so repeat views cost no origin transfer.
        source: '/:dir(p|Badges|certifications|testimonials|casestudy|blogpic|adil-munawar-uploads)/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }
        ]
      }
    ]
  }
};

module.exports = nextConfig;
