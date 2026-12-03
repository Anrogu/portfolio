# 🏠 Interactive 3D Isometric Portfolio

Welcome to my personal portfolio! This project is an interactive 3D web experience set inside an isometric room, showcasing my work and skills in real-time 3D, right in the browser.

> 🚧 **Work in progress.** Features and content are still being added.

## 🚀 Key Features

*   **3D Room:** An isometric scene rendered with Three.js. The procedural room is active while the Blender `.glb` is being prepared.
*   **Animated Interactions:** Smooth transitions, parallax and scroll animations powered by GSAP.
*   **Modern Styling:** Interface and layout built with Tailwind CSS.
*   **Light / dark theme:** Follows the system preference and remembers the user's choice.
*   **Accessibility:** Respects `prefers-reduced-motion`, includes a WebGL fallback and keeps the page usable without JavaScript.
*   **No CDN dependencies:** Three.js, GSAP, Tailwind and the fonts are bundled locally by Vite.

## 🛠️ Tech Stack

*   **3D Modeling:** Blender 🧊
*   **WebGL & 3D Rendering:** Three.js 🌐
*   **Animations:** GSAP 🎬
*   **Styling:** Tailwind CSS 🎨
*   **Build tool:** Vite ⚡

## 📁 Project Structure

```
portfolio/
├── models/                 # 3D assets (.glb exported from Blender)
├── public/draco/           # Decoder local para GLB comprimidos con Draco
├── src/                    # Application source code
├── index.html              # Entry point
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── postcss.config.js       # PostCSS configuration
├── tailwind.config.js      # Tailwind configuration
└── .gitignore
```

## ⚙️ Prerequisites

*   [Node.js](https://nodejs.org/) 22 or newer.
*   A modern browser with WebGL.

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

4. **Open your browser:**
   Go to `http://localhost:5173`.

## 🏗️ Production Build

```bash
npm run build
npm run preview
```

The generated site is in `dist/` and can be deployed to any static host. Because `vite.config.js` uses `base: './'`, it also works from a subdirectory such as GitHub Pages.

## 🌐 Deployment (GitHub Pages)

The site is published to GitHub Pages from the `gh-pages` branch.

*   **Live site:** https://anrogu.github.io/portfolio/
*   **Deploy changes:** `npm run deploy` builds `dist/` and pushes it to `gh-pages`.
*   **First-time setup:** in the repository, open **Settings → Pages**, set **Source** to **Deploy from a branch**, and choose branch `gh-pages` / folder `/ (root)`.

The `deploy` script uses the `gh-pages` package. Pushing to `main` does not deploy automatically; run `npm run deploy` after your changes.

## 🎨 3D Assets

The current scene uses the **procedural room** (`CONFIG.glb.enabled = false` in `src/config.js`). The previous Blender export used generic node names (`Cube`, `Cube.001`, etc.), so it did not activate the interactive hooks.

To use a `.glb` later:

1. Rename the objects in Blender to match the patterns in `src/room.js`: `screen*`, `window_glass*`, `lamp_shade*`, `lamp_light`, `monitor_light`, `chair` and `plant`.
2. Export it as `models/room.glb`.
3. Set `CONFIG.glb.enabled = true`.
4. Optimize the textures and geometry before publishing: the previous export was around 3.4 MB, mostly two PNG textures.

## 📬 Contact

The contact section links directly to email and GitHub. Edit those links in `index.html` if they change.

## 🤝 Contributing

This is a personal portfolio, so contributions to the main design aren't actively sought. If you spot a bug or a way to improve performance, feel free to open an issue or pull request!

## 📄 License

Developed by Ángel Roberto Gutiérrez Ruiz ([Anrogu](https://github.com/Anrogu)).
