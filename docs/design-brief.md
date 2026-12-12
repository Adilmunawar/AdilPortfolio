# Design brief (approved December 2026)

The source of truth for how the portfolio looks, moves and speaks. The approved reference prototype is
`design/hero-concepts/home-v4.html` (plus `software.html` and `case-novascope.html`); the production site in `src/`
must match it. Read this before changing any visual.

## Positioning

Adil Munawar is **Head of AI at AOS Group**: he leads the team behind Earth-observation models, production ML
platforms and agentic systems, co-founded NovaScope, leads AI at Zaraat Dost and is project lead at Nexus Orbits
Pakistan. The site shows finished, working systems for a senior audience. It is not a resume: no education,
no role timelines, no skill bars.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#F6F8FB` | page |
| `--surface` | `#FFFFFF` | cards, panels |
| `--ink` | `#0B1426` | text, navy sections |
| `--muted` / `--faint` | `#5B6678` / `#8A93A3` | secondary text, labels |
| `--blue` | `#1F5EFF` | the single accent |
| `--deep` | `#0B2A7A` | gradients, highlight cards |
| `--line` / `--line2` | `#E2E7EF` / `#D3DBE8` | hairlines, borders |
| `--tint` | `#EEF3FF` | soft accent fills |

Navy feature sections (`.ink-sec`, stats band, ten-band stack, contact) use `#0B1426` to `#0B2A7A`. Tailwind's
colour tokens (`bg-0` … `bg-3`, `text-primary`, `accent`) are the same light palette, so shared components
(readers, Zenith chat, certificate documents) follow it automatically.

## Type

- **Display:** Jost 800 (`--font-display`). Sentence case everywhere; only the hero name is set in capitals.
- **Text:** Inter (`--font-sans`).
- **Labels and data:** IBM Plex Mono 400/500 (`--font-mono`), 11 to 12 px, never uppercase micro-labels except the hero name.
- All three load through `next/font/google` in `src/app/layout.tsx`.

## Motion

- Transform and opacity only. No `backdrop-filter`. `framer-motion` only inside `Zenith/ZenithChat.tsx`.
- Reveals: `[data-reveal]` gets `.in` once (fx/core.ts); `.rise`, `.lines`, `.wipe` are the entrance styles.
  Without JavaScript nothing stays hidden (`html:not(.js)` fallback in `site.css`).
- Ambient loops (cover diagrams, architecture packets, galleries, the ten-band stack, the crop layers) run only
  while their section is on screen and stop once the visitor takes control. Motion stays on for every visitor,
  including when the OS reports reduced motion (Windows ships with animations off). Diagram motion must depict the
  real process, never decoration.

## Signature pieces

- **Hero:** the name in Jost 800 behind a cut-out portrait, a blue outline copy in front traced by the `#ring`
  SVG filter, a soft-light reveal (no glow) and 3D depth parallax; Lahore clock.
- **Scale band** directly under the hero, figures read from the data files.
- **Selected work:** sticky stacked panels at every width; media per project (live imagery, crop layers,
  drag-to-reveal parcels, screen galleries, product compositions, the services wall).
- **Capabilities:** a four-layer animated architecture (inputs, intelligence, platform, delivered).
- **Ten-band stack:** one scene, eleven layers, fanned by scroll.
- **Case studies and notes:** white cards with live diagram covers.
- **Proof:** the original certificate masonry and the full badge wall.

## Copy rules

Formal, flowing prose. No hype, no colon-led labels such as "How it works:", no em or en dashes.
Public wording rules (commercial confidentiality, decided by the owner):
- Say "satellite imagery" or "multispectral satellite imagery"; never name the data source.
- Never name model architectures (HRNet, U-Net, LSTM, GRU, ResNet) or how models were built.
- No India-related projects. No personal demo apps (AdiHunt, AdiFy, AdiFlux, Aditron, AdiMage, AdiGon, Jarvis,
  NUREH, Federals.live). No The Frontier Edit.
- NovaScope: no price, turnaround promises, customer names, discounts, "accepting payments", band statistics or
  fidelity figures, never ZAR-4, "gamma" or model origin. ZAR-3 and HAH-5 may be named without claiming who built them.
- Crop classification is described as crop classification, never as time-series modelling.
- No client, prospect, mill or village names; no farmer data. LAMIS screenshots must have names redacted.

## Accessibility and layout

Mobile first: deliberate at 375 px, tap targets at least 44 px, no horizontal page scroll, nothing hidden under
the Zenith launcher (bottom right). Focus is always visible (2 px accent outline).
