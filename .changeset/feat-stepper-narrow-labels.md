---
'@mfp-design-system/stepper': minor
---

Horizontal steppers no longer overlap their labels on narrow screens. When there is less than 96px per step, the step labels are hidden visually (screen readers still read them) and the current step's label shows below the row. The caption is exposed as the `caption` CSS part. Before, a six-step stepper at 375px drew its labels on top of each other.
