# Jems Optical website

React, TypeScript, Vite, GSAP, three.js. `npm run dev` opens http://localhost:5225.

- Shop facts: `src/data/shop.ts`. Frames: `src/data/frames.ts`. Lenses: `src/data/lenses.ts`.
- The 3D glasses are drawn in code: `src/three/glasses.ts`. The scroll timeline: `src/three/stage.ts`.
- Inner pages: `src/pages` (Frames, EyeTests, Lenses, Visit, NotFound). Contact lenses and care items: `src/data/contacts.ts`. Example prescription: `src/data/prescription.ts`.
- Pages open like a lens from the place that was pressed (View Transitions, `src/styles/pages.css`). Older browsers change page at once.
- Text of each part of the home page: `src/components/scenes.tsx`. The still page uses the same text.
- Reduced motion, no WebGL or a very low screen gets the still page (`src/components/StillHome.tsx`).
- React Bits components (BlurText, TrueFocus, Stepper, GlareHover): `src/components/reactbits/`, unchanged.
- Competitor comparison: `docs/competitors.md`.

## To check before publishing

- Phone numbers 85908 78573 and 95440 45525, email, address.
- Eye test hours, and whether M. Jayesh, BSc Optometry, still tests daily (both from the 2023 app and shop front).
- Permission from the parents of the child in `slit-lamp.webp`.
- Brand signs (Ray-Ban, Police, Fastrack, Carrera, Oakley) are visible in the shop photos: are they still sold?
- Frame photos in `public/images/frames` came from the old website. Are they the shop's to use?
- The sign "free computerised eye test" (in Malayalam) can be read in `front.webp`: still true?
- Anti-fog cloth, lens cleaner, cords and charms, and the four contact lens types: still sold?
- The film on the Visit page is from the shop's YouTube channel and carries the Malabar News logo.
- `noindex` in `index.html` must go when the site is published.
- "Optical Fitter" vacancy on the old site was left out as probably out of date.
