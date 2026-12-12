# AGENTS.md — working rules for this repository

Portfolio of Adil Munawar. Next.js 14 (App Router) + Tailwind 3 + TypeScript, deployed on Vercel at https://adilmunawar.vercel.app. These rules exist because the site is tuned for low-end laptops and phones; every rule below was measured, not guessed.

## Commands

```bash
npm run build          # type-checks and reports "First Load JS" — keep "/" under ~130 kB
NEXT_DIST_DIR=.next-prod npm run build && NEXT_DIST_DIR=.next-prod npx next start -p 3100   # production preview in its own dir, safe while `npm run dev` runs
npx tsc --noEmit       # fast type check
```

There is no working lint setup. `tsconfig.tsbuildinfo` is tracked by mistake; ignore it.

## Architecture rules (do not undo)

1. **The home page ships almost no JavaScript up front.** Every section in `src/app/page.tsx` is a server component under `src/components/site/` (static HTML). Behaviour lives in small modules under `src/components/site/fx/` (default export `init(root)` returning an optional cleanup) that `SiteFX.tsx` imports only when the section comes within ~600px of the viewport; only `fx/core.ts` and `fx/hero.ts` run at once. React-heavy pieces (diagram covers, certificate documents, the Zenith chat) mount through lazy client wrappers inside their section.
2. **Section CSS is global.** The design system is `src/app/site.css` (ported from the approved prototype) plus per-area files in `src/app/css/*.css`, all imported in `layout.tsx`, so deferred content is styled in the server HTML. Route-only pages (`/software`, `/work/novascope`) import their own scoped CSS.
3. **No `framer-motion` outside `src/components/Zenith/ZenithChat.tsx`.** Animate `transform`/`opacity` only; reveals use `[data-reveal]` + `.in` (fx/core.ts).
4. **No `backdrop-filter` / `backdrop-blur-*`.** Use opaque tints.
5. **Loops only while visible.** Ambient motion (covers, packets, galleries, stacks, marquees) runs only while its section is on screen and pauses on hover. It is deliberately **not** switched off for `prefers-reduced-motion`: Windows ships with "Animation effects" off, which froze the whole site for the owner and many visitors (owner decision, Dec 2026). `reduced()` in `fx/util.ts` returns false; do not add reduced-motion blocks that stop animation.
6. **Heavy readers are split out.** Markdown, syntax highlighting and mermaid live in the case-study and note readers, never in a home section.
7. **Images**: the site runs on Vercel Hobby, so `images.unoptimized` is on in `next.config.js`: no Image Optimization transformations or cache reads/writes, ever. Every image is served as the static file in `public/`, so compress before committing: WebP, sized near its display size (run `node scripts/compress-static-images.mjs` for certificate scans and heavy badge SVGs). `next/image` or `<img>` both work; always set width and height. Site assets live in `public/p/`. Pages stay fully static (no ISR, no middleware); the only server work is `/api/chat`. **Every image path goes through `asset()` from `src/lib/asset.ts`**: on Vercel it points at jsDelivr's copy of this public repo pinned to the deployed commit (`next.config.js`), so images cost no Vercel requests or transfer. Lazy chunks are grouped by `webpackChunkName` (`covers`, `site-fx`) so a visit costs one request per group. A full home visit costs Vercel about 23 requests and 410 KB; keep it there.
8. **Mobile first.** Deliberate at 375px, tap targets ≥ 44px, no horizontal overflow, nothing under the Zenith launcher.

## Design system

`docs/design-brief.md` is the design source of truth (tokens, type, motion, copy and public wording rules). Fonts: Jost 800 (display), Inter (text), IBM Plex Mono (labels), via `next/font/google`. The approved visual reference is `design/hero-concepts/home-v4.html`.

## Content data files

- `src/content/profile.ts` — single source for name, roles, channels, services and `sameAs`; read by the layout (metadata, JSON-LD), the home page and the machine-readable routes. Other `src/content/*.ts` modules hold each section's data; items carry a `published` flag where an owner decision is pending.

- `src/lib/projects.json` holds published projects only (read through `src/content/projects.ts` by `#projects`, `/projects/[slug]`, Zenith and the llms routes); unpublished entries live in `src/lib/projects-archive.json`, which nothing imports, so they never reach a bundle. `kind: "model"` and client/agentic entries have **no GitHub link** (`github: null`); only existing public web projects link to GitHub. Never invent metrics, dates or client names.
- `src/lib/case-studies.json`, `src/lib/blog-data.json` — markdown content rendered in the dialogs (tables via `remark-gfm`, `mermaid` fences, and `figure` fences). No em or en dashes in any prose; rewrite with commas, colons or full stops.
- Article covers and inline figures live in `src/components/covers/articles/<slug>.tsx`, one module per article exporting `COVER` and `FIGURES` (keys `<slug>/<figure>`), built on `covers/shared.tsx` (`CoverFrame` with a `loop` length, `CC` classes and `cue()` timings). `covers/articles/index.ts` registers them; `CaseStudyCover`/`NoteCover` fall back to it by the `cover` field. A figure fence is ```` ```figure ```` with the figure id on the first line and a caption on the next; `ArticleFigure.tsx` renders it in a 16:9 box. Motion must depict the real process, never decoration.
- Certificates: `src/components/Achievements.tsx` masonry. Entries without an image render `CertificateDocument.tsx` (issuer themed: MIT red, EUSPA navy, Google) with the real credential ID.
- `src/lib/github-contributions.json`, `src/lib/leetcode-stats.json` — refreshed by GitHub Actions (`scripts/scaffold-*.mjs`).

## Working in parallel

When several agents edit at once, assign file ownership per agent and let one lead run the build and browser checks. Verify in the production preview at 375px (mobile preset) and desktop before reporting.
