# Decisions

Short record of why the project is built the way it is.

## Stack

Next.js (App Router), React, TypeScript (strict), Tailwind CSS v4 with CSS custom properties. Built as a fresh project so the live site stays untouched until the domain swap.

## Single source of truth

All content lives in `src/data/portfolio.ts`, typed by `src/data/types.ts`. Standard Mode, Developer Mode and the terminal read it. No component holds portfolio content.

- Pure serializable data only (no JSX, no icon components), so the terminal can consume it. Icons map from string keys in the UI layer.
- Projects have stable string ids; `open <id>` and `projects --stack` use them.
- Projects reference skills by id. A dev-only check throws on unknown ids.
- Anything unverified is a `TODO(confirm)` comment and the field is omitted, not guessed.

## Two modes

The URL is the only mode state: `/` is Standard, `/?mode=developer` is Developer.

- `ModeShell` reads `useSearchParams` inside `<Suspense>`. Standard is the Suspense fallback, so it ships in the static HTML for recruiters and search engines.
- Developer Mode loads through `next/dynamic`, so its code stays out of the Standard bundle.
- Switching goes through `ModeLink` and `ModeTransition`: a short wipe, then `router.push` with `scroll: false`. Back/forward work because it is a real navigation.
- Reduced motion skips the wipe.
- No global state library. Not needed.

## Honest content rules

- Every project carries a status: client, personal, take-home, assignment, wip. The UI shows the label.
- No invented metrics, users, clients or outcomes. Lighthouse scores appear only after a fresh audit.
- Agent Visualizer is described as a demo.
- Visa status is not shown. Contact leads with email and LinkedIn.

## Visual system (Standard)

Obsidian black, warm ivory, one muted champagne gold used sparingly. Tokens are CSS variables in `globals.css`, exposed through `@theme inline`.

- Planned type: Instrument Serif for display, Geist for body, Geist Mono for labels.
- Each section gets its own composition. No repeated card grid.
- Developer Mode has its own tokens (`--dev-*`) and layout, not a recolor of Standard.

## Animation

Framer Motion only where CSS can't do the job (sequenced reveals, layout transitions). Ambient effects use CSS. No GSAP, Three.js or WebGL. Animate transform and opacity. Every effect has a reduced-motion path.

## Assets

- Portrait: AI-generated from the author's own reference photos, per `docs/IMAGE_GENERATION_PROMPTS.md`.
- Project images: real screenshots only, framed in code. No generated UI.
- Placeholders keep the layout intact until files exist. Nothing depends on a missing image.

## Developer Mode

Workspace of panels, not a window manager. The terminal engine is a pure module (parse, match, run against `portfolio`) separate from the UI, so it can be tested alone. Commands are a fixed registry. No shell, no eval. Clickable Command Guide, so no typing is needed.

## Responsive

Designed per breakpoint. Developer Mode on mobile is a compact workspace with a tappable Command Guide, not a shrunken desktop.

## Dependencies

Added only when first used. Expected: `framer-motion`, `lucide-react`. Not planned: UI kits, state libraries, 3D or animation engines.

## Risks

- Standard flashes briefly before Developer Mode on a direct `?mode=developer` load. Accepted for SEO and no-JS content.
- Unconfirmed facts in the data file. Resolve before the domain swap.
- Confidential details on the Capital Governance Forum project. Confirm before publishing.
- Preview deployment is `noindex`. Remove before the domain swap.

## Order

1. Foundation, data, mode system (done)
2. Standard: tokens and fonts, nav, hero, projects, about, stack, experience, contact
3. Developer: command engine, terminal, Command Guide, apps, mobile
4. Polish: accessibility, performance, reduced motion, OG image
5. Resolve TODO(confirm), remove `noindex`, swap domain
