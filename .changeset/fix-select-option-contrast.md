---
'@mfp-design-system/select': patch
---

The open option list of `<mfp-select>` is readable again when the operating system is in dark mode but the active theme is light, or the other way round. Options now take their background and text colors from the theme tokens, so the list no longer pairs the theme's text color with a surface picked by the OS.
