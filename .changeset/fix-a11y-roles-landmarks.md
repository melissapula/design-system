---
'@mfp-design-system/nav': minor
'@mfp-design-system/alert': patch
'@mfp-design-system/avatar': patch
'@mfp-design-system/divider': patch
'@mfp-design-system/spinner': patch
'@mfp-design-system/angular': minor
---

Clean up roles and landmarks.

- `<mfp-nav-bar>`: the items' wrapper no longer carries a second `role="navigation"` inside the `<nav>`, so screen readers list one landmark instead of two. A new `label` property names that landmark (default `"Main"`), so two bars on one page can be told apart. `MfpNavBarComponent` in `@mfp-design-system/angular` gains the matching `label` input.
- `<mfp-alert>`: `info` and `success` now use `role="status"`, which waits for a pause in speech. `warning` and `error` keep `role="alert"`, which interrupts.
- `<mfp-avatar>`: the initials and the placeholder icon now have `role="img"`, so their `aria-label` is allowed and read. Changing `src` after an image failed no longer schedules a second update.
- `<mfp-divider>`: a vertical divider now has `aria-orientation="vertical"`.
- `<mfp-spinner>`: the label is now visually hidden text inside the `role="status"` element instead of an `aria-label` on it, because a live region announces its text, not its `aria-label`.
