---
'@mfp-design-system/form-field': patch
---

Make the hint and error reachable by assistive technology. The slotted control now gets the error text (or the hint text) as `aria-description`. Before, it got an `aria-describedby` pointing at ids inside the shadow root, which can't resolve from the light DOM, so nothing was announced. Setting `error`, `hint` or `required` after the first render now updates the control's `aria-description`, `aria-invalid` and `aria-required`; before, they were only set when the control was first slotted.
