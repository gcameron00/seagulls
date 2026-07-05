# 🐦 Seagulls

A small, framework-free static website about seagulls — and specifically about the fact
that they operate across **more environments than humans do**: land, sea, and air.

Where we master a single environment and need machines to visit the others, a gull walks the
promenade, floats on the swell, and rides a sea breeze — often within one afternoon. This site
makes that case, explains the anatomy behind it, explores the seagull's scavenging lifestyle,
and includes a little **Seagull vs Tourist** arcade game.

> Hosted on **Cloudflare Pages**. Plain HTML, CSS, and vanilla JavaScript — no framework, no
> build step, no dependencies.

---

## ✨ What's on the site

| Page | Path | What it covers |
| --- | --- | --- |
| **Home** | `/` | The premise (three modes vs one) and a seagull-vs-human scorecard. |
| **Adaptations** | `/adaptations/` | How a gull's body is adapted to land, sea, and air. |
| **Lifestyle** | `/lifestyle/` | Scavenging, intelligence, and life alongside people. |
| **Game** | `/game/` | *Seagull vs Tourist* — grab chips, dodge tourists, beat the clock. |
| **About** | `/about/` | Why the site exists and how it's built. |

---

## 🗂️ Project structure

```
.
├── index.html              # Home
├── about/index.html        # About
├── adaptations/index.html  # Land / Sea / Air anatomy
├── lifestyle/index.html    # Scavenging lifestyle
├── game/index.html         # Seagull vs Tourist game page
├── assets/
│   ├── favicon.svg         # Gull-silhouette favicon (light/dark aware)
│   ├── css/styles.css      # Single design system: palette, layout, components
│   └── js/
│       ├── main.js         # Shared header/footer injection + mobile nav
│       └── game.js         # The canvas arcade game
├── docs/
│   └── IMPLEMENTATION_PLAN.md
└── README.md
```

Each page lives in its own folder with an `index.html`, so URLs are clean (`/about/`, not
`/about.html`). The **header and footer are injected by `assets/js/main.js`** from a single
definition, so navigation stays consistent without duplicating markup across pages.

---

## 🎨 Design

- **One stylesheet** (`assets/css/styles.css`) built around CSS custom properties.
- A **coastal palette** — sea blue, sky, sand — with per-mode accent colours for Land / Sea / Air.
- **Automatic light & dark mode** via `prefers-color-scheme`.
- Responsive layout, a mobile nav toggle, reduced-motion support, and a skip-to-content link.

## 🎮 The game

`Seagull vs Tourist` is a self-contained HTML `<canvas>` game in `assets/js/game.js`:

- **Move** with the arrow keys / **WASD**, or **drag** on a touchscreen. **P** pauses.
- **Grab golden chips** for points; **avoid tourists**, who cost points and briefly stun you.
- 45-second rounds; your best score is saved to `localStorage`.

No libraries — just the Canvas 2D API and `requestAnimationFrame`.

---

## 🚀 Running locally

There's no build step. Because pages use root-absolute paths (e.g. `/assets/...`) and pretty
folder URLs, serve the folder over HTTP rather than opening files directly:

```bash
# Python 3 (bundled on most systems)
python3 -m http.server 8080

# …or Node's one-liner
npx serve .
```

Then open <http://localhost:8080>.

---

## ☁️ Deploying to Cloudflare Pages

1. Push this repository to GitHub (already the case here).
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Pick this repo and configure the build:
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `/` (the repository root)
4. **Save and Deploy.** Every push to the default branch triggers a new deployment; pull requests
   get preview URLs automatically.

Since the site is pure static files, Cloudflare serves it directly with no build required.

---

## 🤝 Contributing

Content is written to be broadly accurate and appreciative of gulls, with a light tone.
Corrections, better facts, new sections, and game tweaks are all welcome — open an issue or a PR.

See [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) for the build plan and ideas for
what could come next.
