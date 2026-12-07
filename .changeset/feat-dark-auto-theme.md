---
'@mfp-design-system/tokens': minor
---

New `themes/dark-auto` export: the dark theme wrapped in `@media (prefers-color-scheme: dark)`, so an app can follow the operating system's dark mode setting with one import instead of copying `dark.css` into its own media query. It is generated from `dark.css` at build time, so the two stay in step.
