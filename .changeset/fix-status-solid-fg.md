---
'@mfp-design-system/tokens': minor
'@mfp-design-system/toast': patch
'@mfp-design-system/button': patch
'@mfp-design-system/icon-button': patch
---

Add `--color-status-{success,warning,error,info}-solid-fg`, the text color for each solid status background, like `--color-brand-primary-fg` for the brand color.

Under the `dark` theme the error and info solids are brighter, and white text on them measured 3.76:1 and 3.68:1. The `dark` theme now sets their `-solid-fg` to dark gray (4.7:1 and 4.8:1). Light mode is unchanged: white on error and info, dark gray on success and warning.

Toasts and the danger variants of button and icon-button use these tokens, falling back to the old colors with tokens 1.0.0.
