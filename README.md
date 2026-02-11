# Interactive Typography ✦

> Text as art. A kinetic typography playground where letters become particles that respond to your cursor.

**[Live Demo →](https://dprrwt.github.io/interactive-typography/)**

![Interactive Typography](https://img.shields.io/badge/type-exhibition-purple) ![Vanilla TypeScript](https://img.shields.io/badge/stack-TypeScript%20%2B%20Canvas-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## What Is This?

Type any word. Watch it materialize as thousands of particles. Move your cursor and watch the letters respond — pushed, pulled, scattered, swirled, or waved depending on the mode.

Five interaction modes, five color palettes, one canvas. No frameworks. No dependencies. Just TypeScript and the Canvas API.

## Modes

| Key | Mode | Description |
|-----|------|-------------|
| `1` | **Magnetic** | Letters repel from your cursor, spring back when you move away. Click to amplify. |
| `2` | **Wave** | Ripples flow through the text from your cursor position, like dropping a stone in water. |
| `3` | **Explode** | Click anywhere to blast letters apart. They reform after a beat. Satisfying. |
| `4` | **Gravity** | Letters fall with gravity, bounce off the floor. Hold click to attract them to your cursor. |
| `5` | **Vortex** | Swirls particles in a spiral around your cursor. The closer, the faster. |

## Color Palettes

Press `C` to cycle:

- **Aurora** — cyan → blue → magenta (default)
- **Ember** — orange → gold → yellow
- **Ocean** — deep blue → teal → sky
- **Violet** — purple → lavender → white
- **Mono** — pure grayscale

## Controls

| Input | Action |
|-------|--------|
| Type in the text box | Change the displayed text |
| Click buttons or press `1-5` | Switch interaction mode |
| Press `C` | Cycle color palette |
| Move cursor / touch | Interact with particles |
| Click / hold | Mode-specific action |

## Tech

- **Vanilla TypeScript** — no React, no frameworks, no dependencies
- **Canvas 2D API** — particle rendering at 60fps
- **Offscreen text sampling** — renders text to hidden canvas, samples pixel positions to create particle layout
- **Particle morphing** — when you change text, particles smoothly retarget to new positions
- **DPR-aware** — crisp on retina displays
- **Touch support** — works on mobile

## Run Locally

```bash
git clone https://github.com/dprrwt/interactive-typography.git
cd interactive-typography
npm install
npm run dev
```

## Build

```bash
npm run build    # Output in dist/
npm run preview  # Preview the production build
```

## Deploy

Deployed to GitHub Pages via the `gh-pages` branch. Uses Vite with `base: '/interactive-typography/'`.

## Architecture

```
src/
├── main.ts           ← Entry: canvas setup, input handling, render loop
├── Particle.ts       ← Particle class with physics for each mode
├── TextRenderer.ts   ← Text → particle conversion, morphing, palettes
└── style.css         ← Minimal dark UI
```

The core idea: render text to an offscreen canvas, sample the pixel data to find where the text exists, create a particle at each sampled position. Each particle knows its "home" position and has physics that vary by mode.

## License

MIT — build something beautiful with it.

---

*Built by [dprrwt](https://dprrwt.me) · Part of the [exhibitions](https://dprrwt.me/exhibitions) collection*
