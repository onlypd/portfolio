# Param Dange · Portfolio

A React portfolio with a Three.js sculpture, a walking robot and five weather scenes. Motion begins automatically. Devices without WebGL 2 use a rotating image and animated robot sprites.

## Local development

Install Node.js and npm. This project was tested with Node.js 24.

```sh
npm ci
npm start
```

Open http://localhost:3000. Use the navigation links or scroll through Home, Projects, Experience, Skills and Contact. The theme button switches between light and dark.

## Checks and production build

```sh
npm test -- --watchAll=false --runInBand
npm run build
```

Serve the contents of `build/` at the site root. Keep the generated JavaScript chunks and both GLB files alongside the built page.

## Editing

- Edit hero text, projects and contact links in `src/App.js`. Experience and skills are in `src/components/`.
- `src/Journey.js` tracks the active section and controls the scenery. `src/Companion.js` synchronizes the robot with scrolling.
- The WebGL renderers in `src/graphics/` load on demand. Model sources and licensing are in [MODEL-CREDITS.md](MODEL-CREDITS.md).
- The footer uses a small WebP derivative of `src/assets/profile.jpg`. Update `src/assets/profile.webp` when changing the portrait.
