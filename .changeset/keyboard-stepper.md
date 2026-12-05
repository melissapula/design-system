---
'@mfp-design-system/stepper': patch
---

Clickable steps in a horizontal stepper can be reached with Tab and activated with Enter or Space. The step row was `display: contents`, which has no box and so can't take focus; it's now a flex column with the same layout.
