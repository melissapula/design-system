---
'@mfp-design-system/button': patch
'@mfp-design-system/icon-button': patch
'@mfp-design-system/input': patch
'@mfp-design-system/select': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/date-picker': patch
'@mfp-design-system/checkbox': patch
'@mfp-design-system/switch': patch
---

Calling `focus()` on the element now focuses the control inside it, instead of doing nothing. This also fixes `autofocus`, and lets the browser move focus to an invalid required checkbox or switch when a form submit is blocked.
