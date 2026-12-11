# EBLAL IMMERSIVE — Anatomy of Precision

Independent project. React + TypeScript + Vite + Three.js + React Three Fiber + Drei + GSAP + Lenis.

## Run
```
npm install
npm run dev      # development
npm run build    # type-check + production build
npm run preview  # serve the build
```

## Anatomy assets (required, not included)
Put the real GLB files in `public/models/` (names in `public/models/README.md`,
configurable in `src/data/anatomyAssets.ts`). Missing files are reported in the
Anatomy section; no placeholder geometry is ever rendered as anatomy.
You can also load GLBs from disk with the "Load GLB files from this computer" button.

## Content
All company content (divisions, products, brands, services, projects, contact) lives in
`src/data/content.ts` as clearly marked placeholders. Replace with verified information.
