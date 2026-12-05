---
'@mfp-design-system/react': minor
---

New `@mfp-design-system/react` package: React components for every mfp custom element, generated from the Custom Elements Manifests with `@lit/react`. Props are set as element properties, each public event becomes a typed `on` + PascalCase prop (`onChange`, `onMfpToggle`), and each component exports its props type. Supports React 17, 18 and 19.
