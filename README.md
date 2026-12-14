# Daksh Jain, Portfolio

Personal site: React, Vite, TypeScript, Tailwind CSS, Framer Motion, three.js r150 (self-hosted in `public/vendor/`).

**Live:** https://djain18.github.io/daksh-portfolio/

A scroll story around one particle bust (`src/hero/bust.ts`, `src/stage.tsx`): hero, everything in one place,
work, projects, contact. Every fact on the page lives in `src/data.ts`.

The bust is Daksh's own head: a 3D model generated from his photo with Tencent Hunyuan3D 2.1 (machine generated,
Tencent Hunyuan 3D 2.1 Community License; Tencent is not affiliated with this site), sampled into `public/bust-v2.bin`
(grid indices + octahedral normals). Until 14 Dec 2026 it was the "Infinite, 3D Head Scan" by Lee Perry-Smith, CC BY 3.0. Layout and motion inspired by Kin on motionsites.ai.

Performance notes: the bust renders at most 60 fps and 30 fps when nothing moves, the cursor fluid
runs only after the pointer moves, and slow machines step down on their own (1x pixel ratio, then no
fluid and 30 fps). Fonts (Geist, Geist Mono, VT323; SIL OFL 1.1) are self-hosted in `public/fonts/`.
No backdrop blurs or blur filters sit over the live canvas: they are recomputed every frame.
