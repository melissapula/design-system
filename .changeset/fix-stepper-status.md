---
'@mfp-design-system/stepper': patch
---

Announce each step's status and follow `error` changes. A non-clickable step put its status in an `aria-label` on a generic `<div>`, where the attribute isn't allowed and isn't reliably announced. The status ("completed", "in progress" or "error") is now visually hidden text after the label; clickable steps keep their `aria-label`. Setting a step's `error` after it renders now updates its status; before, the stepper only re-derived statuses when `current`, `orientation` or `clickable` changed, or when steps were added.
