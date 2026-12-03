# 🏠 Interactive 3D Isometric Portfolio

My personal portfolio, built as an interactive 3D experience set inside an isometric room. The room reacts to scrolling, the cursor and the selected theme, while the content stays fast, responsive and accessible.

**Live site:** https://anrogu.github.io/portfolio/

## ✨ Key Features

*   **Procedural 3D room:** rendered with Three.js, including desk, monitors, aquarium with animated fish, plants, lamp and window. No external model is required.
*   **Scroll-driven scene:** the room moves, rotates and scales through four states (`hero`, `about`, `projects`, `contact`) as you scroll.
*   **Smooth interactions:** pointer/touch parallax, a 90° "Change view" rotation, animated screens and a day/night lighting transition powered by GSAP.
*   **Day / night theme:** follows the system preference on first visit, remembers the user's choice in `localStorage`, and updates the 3D lighting and materials.
*   **Loading experience:** progress bar until the room is ready, with a safety timeout so the loader never blocks the page.
*   **Accessibility:** skip link, visible focus states, ARIA labels, `prefers-reduced-motion` support, a WebGL fallback and a `<noscript>` notice. All text content remains usable without the 3D scene.
*   **No CDN at runtime:** Three.js, GSAP, Tailwind, the fonts and the Draco decoder are bundled locally by Vite.
*   **Fully responsive:** layout, 3D framing and quality settings adapt to mobile and desktop.

## 🛠️ Tech Stack

| Area | Technology |
| --- | --- |
| 3D rendering | [Three.js](https://threejs.org/) |
| Animation | [GSAP](https://gsap.com/) + ScrollTrigger |
| Styling | [Tailwind CSS](https://tailwindcss.com/) |
| Build tool | [Vite](https://vite.dev/) |
| Fonts | Plus Jakarta Sans & JetBrains Mono (via Fontsource) |
| 3D modeling (optional) | Blender |
| Deployment | GitHub Pages (`gh-pages` branch) |

## ⚡ Performance & Scroll

The scroll experience was tuned and measured on Firefox (Linux) with an integrated Intel HD Graphics 400 GPU. After warm-up, scroll and idle rendering stay around **17 ms per frame (~59 fps)**, with no frames above 50 ms and only occasional frames above 33 ms per 3-second scroll.

What keeps it smooth:

*   **Canvas resolution caps:** desktop renders at most at `1.25x` device pixel ratio and mobile at `1.5x`, instead of the full `2x` on retina screens.
*   **Conditional MSAA:** antialiasing is only enabled when the canvas renders at native resolution; when it is downscaled, the downscale itself acts as antialiasing.
*   **Cheaper shadows:** the shadow map is `1024px` (instead of `2048px`), enough for the stylized room.
*   **Lighter glass cards:** large card `box-shadow`s were removed and the backdrop blur reduced, since they repainted over the animating canvas and caused long frames.
*   **Direct scroll mapping:** `scrub: 0.6` makes the room follow the scroll closely without visible lag.
*   **Stable triggers:** `ScrollTrigger.config({ ignoreMobileResize: true })` avoids jumps when the mobile address bar changes the viewport, and triggers are refreshed once fonts finish loading.
*   **Fixed GPU hints:** the progress bar uses `transform` only and `will-change: transform`.

These values live in `src/config.js` and `src/styles.css`, so they can be adjusted for other devices if needed.

## 📁 Project Structure

```
portfolio/
├── public/
│   └── draco/                # Local Draco decoder for compressed GLB files
├── src/
│   ├── main.js               # Boot sequence, loader and WebGL fallback
│   ├── scene.js              # Renderer, orthographic camera, lights, groups
│   ├── room.js               # Procedural room (aquarium, desk, monitors…)
│   ├── motion.js              # Fish, plant sway and per-frame animation
│   ├── scroll.js             # GSAP ScrollTrigger and room states
│   ├── theme.js              # Day/night theme and lighting
│   ├── ui.js                 # Project cards and scene controls
│   ├── content.js            # Projects shown in the portfolio
│   ├── config.js             # Central configuration (quality, themes, scroll)
│   ├── glb-loader.js         # Optional GLB loading with Draco support
│   ├── gsap.js               # GSAP + ScrollTrigger registration
│   ├── utils.js              # Reduced-motion and mobile helpers
│   └── styles.css            # Tailwind entry, theme tokens and glass styles
├── index.html                # Page structure, metadata and sections
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── .gitignore
```

## ⚙️ Prerequisites

*   [Node.js](https://nodejs.org/) 22 or newer.
*   A modern browser with WebGL. If WebGL is unavailable, the site falls back to the static content.

## 📦 Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Anrogu/portfolio.git
   cd portfolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open the browser:** go to `http://localhost:5173`.

## 🧪 Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with HMR. |
| `npm run build` | Generate the production build in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run deploy` | Build and publish `dist/` to the `gh-pages` branch. |

## 🏗️ Production Build

```bash
npm run build
npm run preview
```

The generated site is in `dist/`. `vite.config.js` uses `base: './'`, so the build also works from a subdirectory such as a GitHub Pages project site.

## 🌐 Deployment (GitHub Pages)

The site is live at **https://anrogu.github.io/portfolio/** and is published from the `gh-pages` branch.

*   **Deploy changes:** run `npm run deploy`. It builds `dist/` and pushes the result to `gh-pages` with the `gh-pages` package.
*   **Pages configuration:** **Settings → Pages → Source: Deploy from a branch → `gh-pages` / `/ (root)`**.
*   Pushing to `main` does **not** deploy automatically. Run `npm run deploy` after merging changes.
*   `public/.nojekyll` is included so GitHub Pages serves the generated assets without Jekyll processing.

## 🎛️ Configuration

Most of the experience is defined in `src/config.js`:

*   **Themes:** day/night light intensities, lamp and monitor emission, window glass and baked-material tints.
*   **Rendering:** pixel ratio caps, exposure, shadow map size and shadow extent.
*   **Scroll:** section order, per-breakpoint room states (`x`, `y`, rotation, scale) and `scrub`.
*   **Room:** procedural vs. GLB (`CONFIG.glb.enabled`), target size, Draco path and baked-texture mode.
*   **Screen palette:** colors cycled by the "Change view" control.

Portfolio content (title, tags, description and URL for each project) lives in `src/content.js`.

## 🎨 3D Assets

The site currently ships with the **procedural room** (`CONFIG.glb.enabled = false`), which activates every interaction out of the box.

A Blender `.glb` can be enabled later:

1.  Rename the objects in Blender to match the patterns used by `src/room.js`: `screen*`, `window_glass*`, `lamp_shade*`, `lamp_light`, `monitor_light`, `chair` and `plant`.
2.  Export it as `models/room.glb`.
3.  Set `CONFIG.glb.enabled = true` in `src/config.js`.
4.  Optimize textures and geometry before publishing (the previous export was around 3.4 MB, mostly two PNG textures).

If the file is missing or fails to load, the procedural room is used as a fallback.

## ♿ Accessibility

*   `prefers-reduced-motion` disables non-essential animations and the intro pop-in.
*   The 3D canvas is decorative (`aria-hidden`) and never captures pointer events.
*   Controls have ARIA labels and visible keyboard focus.
*   Without WebGL, the scene controls are hidden and the content remains fully available.
*   Without JavaScript, the loader is hidden and a notice explains that only the 3D scene and the project list require it.

## 📬 Contact

The contact section links directly to email and GitHub. Update those links in `index.html` if they change.

## 🤝 Contributing

This is a personal portfolio, so contributions to the main design aren't actively sought. If you spot a bug or a way to improve performance, feel free to open an issue or pull request.

## 📄 License

Developed by Ángel Roberto Gutiérrez Ruiz ([Anrogu](https://github.com/Anrogu)).
