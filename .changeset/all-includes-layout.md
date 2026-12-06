---
'@mfp-design-system/all': minor
---

Re-export `@mfp-design-system/layout`, so `import '@mfp-design-system/all'` now also registers `<mfp-container>`, `<mfp-row>` and `<mfp-col>`. Layout's utility classes still need their own `import '@mfp-design-system/layout/utilities.css'`.
