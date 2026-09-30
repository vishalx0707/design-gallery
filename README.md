# My designs

Vishal's gallery of 24 poster compositions. An art-led scroll, a full index, and a fullscreen poster viewer. Designed by [Vishal](https://vishalkaithoju.com), made with [grit](https://grit-amber.vercel.app/tool).

## Run locally

```sh
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4173/. The root `index.html` also opens directly, with a static poster stack and gradient button when WebGL is unavailable.

## Deploy on Vercel

Import this repository into Vercel. `vercel.json` selects the static framework, runs `npm run build`, and serves `dist/`. No environment variables or backend are needed. The finished posters, preview images, scripts, and fonts are included in the build. Image and font requests use relative paths.

## Interaction

- Lenis smooths desktop wheel scrolling; phones retain native touch scrolling.
- GSAP handles scroll movement, paper tilt, the Scroll/Index layout transition, and the viewer.
- Three.js bends the actual poster images into the cover stack and draws the animated gradient shader in the Open grit button.
- Each letter in the pixel grit wordmark morphs into an ASCII silhouette on hover or keyboard focus.
- Reduced motion skips scroll animation and uses a static cover and button.
- Posters keep their complete aspect ratio. The viewer supports arrow keys, Escape, touch swipes, source details, and downloads.

## Source files

`src/` contains the HTML, styles, and animation modules. `build.cjs` bundles the JavaScript, stamps the CSS/script URLs with content hashes, and creates `dist/`. The root generated files remain usable for a simple local preview.

`posters/` contains 24 full-resolution WebP compositions; `thumbs/` contains lighter previews. `works.json` and `sources.json` record copy and image provenance. `assets/sources/` contains the Pinterest images, and `assets/grit/` contains selected treatments from the local grit renderer. Source pins are linked with each artwork.

`compose.py` creates the poster compositions. `build_gallery.py` prepares thumbnail/data assets. To rebuild the artworks, run them in that order. No new image-model artwork was generated for this collection.

The website uses local Anybody, Commissioner, Departure Mono, and Geist Pixel fonts. The poster artwork additionally uses Besley, Grenze Gotisch, and Trispace. Font license notices are included in `fonts/`.

Motion libraries: [Lenis](https://github.com/darkroomengineering/lenis), [GSAP](https://gsap.com), [Three.js](https://threejs.org).
