# Implementation Plan — Seagulls Site

This document captures the plan for building out the Seagulls website, the decisions behind it,
and a backlog of possible future work. It reflects the initial build delivered in response to the
"Initial site build" issue.

## 1. Goals

From the project brief:

1. A website about seagulls, centred on the idea that they **cover more modes than humans** —
   **land, sea, and air**.
2. Explain **how their bodies are adapted** to work in each environment.
3. Cover their **lifestyle** — especially scavenging, and how well suited they are to it.
4. Include a **Seagull vs Tourist** game.
5. **Static** site (HTML/CSS/JS, **no framework**), hosted on **Cloudflare Pages**.
6. Documentation first: **README**, **About** page, and any other useful docs; then an
   implementation plan; then a proposed front end.

## 2. Constraints & principles

- **No framework, no build step.** Hand-written HTML/CSS/JS served as static files. This keeps the
  project approachable, dependency-free, and a perfect fit for Cloudflare Pages (zero build config).
- **Progressive enhancement.** All core content is in the HTML. JavaScript only enhances: it injects
  shared chrome and runs the game. The prose is readable even if JS fails.
- **One design system.** A single CSS file with custom properties, so the whole site shares a
  palette, spacing, and components, and light/dark mode "just works".
- **Accessibility baked in.** Semantic landmarks, a skip link, `aria-current` on the active nav item,
  keyboard-operable game, and `prefers-reduced-motion` handling.

## 3. Information architecture

| Page | Purpose |
| --- | --- |
| **Home** (`/`) | Hook the visitor with the three-modes premise; scorecard vs humans; teasers to deeper pages. |
| **Adaptations** (`/adaptations/`) | The anatomy/physiology enabling land, sea, and air, split into three clearly themed sections plus a summary matrix. |
| **Lifestyle** (`/lifestyle/`) | Why three modes = three larders; clever foraging; living with people; life cycle. |
| **Game** (`/game/`) | The Seagull vs Tourist arcade game with HUD and instructions. |
| **About** (`/about/`) | Project rationale, contents, how it's built, deployment pointer. |

Pages use folder + `index.html` for clean URLs.

## 4. Technical design

### Shared chrome via JS injection
`assets/js/main.js` holds the single source of truth for navigation. Each page includes empty
`<div id="site-header">` / `<div id="site-footer">` placeholders that the script replaces with the
real header/footer, marking the active link and wiring the mobile menu. This avoids copy-pasting
nav markup into every page.

### Styling
`assets/css/styles.css` defines:
- Palette + layout tokens as CSS custom properties, with a `prefers-color-scheme: dark` override.
- Per-mode accent colours (`--land`, `--sea`, `--air`).
- Reusable components: hero, cards, mode cards, stat band, comparison table, feature lists,
  callouts, buttons, footer, and the game shell/overlay.

### The game (`assets/js/game.js`)
- Fixed 800×500 logical canvas, responsively scaled by CSS.
- A `requestAnimationFrame` loop with delta-time updates (clamped to survive tab switches).
- **Gull:** velocity-based movement with drag, driven by keyboard or pointer; brief stun on hit.
- **Chips:** collectibles, continuously topped up; collision → +1.
- **Tourists:** cross the beach; collision → −2 and a knockback/stun.
- 45-second timer, HUD, pause (**P**), and a persisted best score (`localStorage`).
- Simple procedural sprites drawn with the Canvas 2D API — no image assets to load.

## 5. Build order (as delivered)

1. Design system CSS (foundation everything else uses).
2. Shared header/footer script + favicon.
3. Home page.
4. Adaptations page.
5. Lifestyle page.
6. Game page + game engine.
7. About page.
8. Docs: README + this plan.

## 6. Testing / verification

- Static HTML/CSS/JS — verified by serving locally and clicking through all pages, nav states,
  light/dark modes, mobile nav toggle, and playing the game (keyboard + pointer, scoring, timer,
  pause, game-over, best-score persistence).
- No automated test suite yet (see backlog).

## 7. Deployment

Cloudflare Pages, framework preset **None**, empty build command, output directory = repo root.
Pushes deploy automatically; PRs get preview URLs. See the README for step-by-step settings.

## 8. Backlog / future ideas

- **Content:** species spotlights (herring, black-headed, kittiwake…), a "myths about gulls"
  section, citations/further-reading, and photography or illustrations.
- **Game:** difficulty ramp, power-ups (a stolen ice cream = temporary speed), sound effects,
  a shareable score, and mobile on-screen buttons as an alternative to drag.
- **Polish:** subtle scroll animations (respecting reduced-motion), an OG/social share image,
  and a `sitemap.xml` / `robots.txt`.
- **Quality:** HTML validation and a link checker in CI; optional Lighthouse budget check.
