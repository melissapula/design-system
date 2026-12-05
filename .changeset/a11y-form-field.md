---
'@mfp-design-system/form-field': patch
---

A slotted `<input>`, `<select>` or `<textarea>` now gets the field label as its accessible name. The visible `<label for>` lives in the shadow root and cannot name a control in the light DOM. A control that already has `aria-label` or `aria-labelledby` is left alone.
