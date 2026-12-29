---
'@mfp-design-system/angular': minor
---

Apps now bundle only the wrappers they import. Each element package has its own entry point, such as `@mfp-design-system/angular/input` or `@mfp-design-system/angular/nav`, and the package is marked `"sideEffects": false`, so imports from `@mfp-design-system/angular` are tree-shaken too. Previously, importing any wrapper bundled every element package. Existing imports keep working unchanged.
