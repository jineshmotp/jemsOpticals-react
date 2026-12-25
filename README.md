# Jems Optical website

React, TypeScript, Vite, GSAP, three.js. `npm run dev` opens http://localhost:5225.

- Shop facts: `src/data/shop.ts`. Frames: `src/data/frames.ts`. Lenses: `src/data/lenses.ts`.
- The 3D glasses are drawn in code: `src/three/glasses.ts`. The scroll timeline: `src/three/stage.ts`.
- Inner pages: `src/pages` (Frames, EyeTests, Lenses, Visit, NotFound). Contact lenses and care items: `src/data/contacts.ts`. Example prescription: `src/data/prescription.ts`.
- Pages open like a lens from the place that was pressed (View Transitions, `src/styles/pages.css`). Older browsers change page at once.
- Text of each part of the home page: `src/components/scenes.tsx`. The still page uses the same text.
- Reduced motion, no WebGL or a very low screen gets the still page (`src/components/StillHome.tsx`).
- React Bits components (BlurText, TrueFocus, Stepper, GlareHover): `src/components/reactbits/`, unchanged.
- Files in `public` are reached through `src/lib/asset.ts`, so the site also works inside a folder.
- Live copy on GitHub Pages: `npm run build:pages`, then the contents of `dist` go to the `gh-pages` branch. With an own domain, build with `npm run build` and `node scripts/pages.mjs` instead.
- Competitor comparison: `docs/competitors.md`.

## To check before publishing

Confirmed by the owner on 25 December 2026, same as on the old website: phone numbers, email, address, opening hours, contact lens types, care items, frame photos, and M. Jayesh testing at the shop.

Still open, because the old website does not say it:

- The sign "free computerised eye test" (in Malayalam) can be read in `front.webp`: still true?
- Brand signs (Ray-Ban, Police, Fastrack, Carrera, Oakley) are visible in the shop photos: still sold?
- The film on the Visit page carries the Malabar News logo.
- "Optical Fitter" vacancy on the old site was left out: still open?
- `noindex` in `index.html` must go when the site is published.
