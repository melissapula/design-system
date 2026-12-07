---
'@mfp-design-system/radio': patch
---

Calling `focus()` on `<mfp-radio-group>` now focuses the checked radio, or the first enabled one when nothing is checked, instead of doing nothing. A disabled group still takes no focus.
