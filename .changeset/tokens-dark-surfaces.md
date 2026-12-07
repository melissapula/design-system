---
'@mfp-design-system/tokens': major
'@mfp-design-system/tooltip': patch
'@mfp-design-system/toast': patch
'@mfp-design-system/footer': patch
'@mfp-design-system/switch': patch
'@mfp-design-system/input': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/select': patch
'@mfp-design-system/date-picker': patch
'@mfp-design-system/modal': patch
---

Fix dark-mode surfaces and replace hardcoded colors with semantic tokens.

- New tokens `--color-background-inverse` (dark gray; light gray under the `dark` theme) and `--color-background-backdrop` (`rgba(0, 0, 0, 0.5)`).
- Tooltip, the default toast and the `dark` footer use `--color-background-inverse`. Under the `dark` theme they now turn light, so they no longer disappear into the page (1:1 before) and the dark footer's text is 7.2:1 instead of 2.4:1. The dark footer therefore renders light in dark mode.
- The `dark` theme's `--color-text-brand` is now a light tint of the loaded brand color instead of always blue, so warm themes keep warm brand text in dark mode.
- The switch's unchecked track uses `--color-border-strong`, like checkbox and radio borders. The white thumb on the track goes from 1.5:1 to 2.5:1 in light mode and 4.8:1 in dark mode.
- Focus and invalid rings on input, textarea, select and date-picker follow `--focus-ring-color` and `--color-status-error-solid` instead of fixed blue and red, so they match the theme. The modal backdrop uses `--color-background-backdrop`.

The components still work with tokens 0.9.x: where `--color-background-inverse` is missing, tooltip, toast and the dark footer use `--color-text-default` for their surface, which flips with the 0.9 `dark` theme too.
