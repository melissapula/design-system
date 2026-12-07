---
'@mfp-design-system/layout': patch
---

`sideEffects` now lists the `src/` entry files as well as `dist/`. A bundler that resolves the TypeScript sources, as Storybook does, treated `import './row.js'` as removable, so `<mfp-row>`, `<mfp-col>` and `<mfp-container>` were never registered there. Builds from `dist/` were unaffected.
