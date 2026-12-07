---
'@mfp-design-system/form-field': patch
---

Clicking the label now focuses the slotted control, and toggles it if it is a checkbox or radio, as a native label does. The label's `for` attribute could never reach the control, because the label is in the shadow root and the control is in the light DOM, so clicking it did nothing. A disabled control, including one in a disabled `<fieldset>`, is left alone. The dangling `for` attribute is removed.
