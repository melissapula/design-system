---
'@mfp-design-system/tokens': minor
'@mfp-design-system/tabs': patch
'@mfp-design-system/badge': patch
---

Keep brand-colored text and focus rings visible in dark mode.

- `--color-text-brand` now follows the loaded theme in light mode (`--color-brand-primary`) instead of always being blue. No component used it before this release.
- The `dark` theme sets `--focus-ring-color` to `--color-text-brand`, its lightened brand tint. With the navy theme the ring was 1.2:1 against the dark page; it is now 5.8:1.
- The selected tab's text and underline use `--color-text-brand`. In light mode that is the same brand color as before; in dark mode the selected tab goes from 1.2:1 (navy) and 3.2-3.5:1 (other themes) to at least 5.8:1.
- An outlined brand badge uses `--color-text-brand`, so it no longer disappears on a dark page.
