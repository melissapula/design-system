---
'@mfp-design-system/input': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/select': patch
'@mfp-design-system/date-picker': patch
'@mfp-design-system/checkbox': patch
'@mfp-design-system/switch': patch
'@mfp-design-system/radio': patch
---

Support form reset and disabled fieldsets, like native controls. `form.reset()` now puts each control back to the value or checked state it had when it was first added to the page, and the form value follows. Inside `<fieldset disabled>`, the inner control is disabled and the host looks disabled, while the public `disabled` property keeps whatever you set. Before, reset left user-entered values in place and a disabled fieldset left the controls editable. If your code relied on values surviving `form.reset()`, set them again after the reset. The date picker also closes its calendar when the form resets or the control becomes disabled.
