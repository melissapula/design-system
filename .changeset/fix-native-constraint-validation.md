---
'@mfp-design-system/input': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/select': patch
'@mfp-design-system/date-picker': patch
---

Use native constraint validation and point the browser's message at the control. `mfp-input` and `mfp-textarea` now report the inner control's own validity, so `<mfp-input type="email" value="abc">` is invalid (`typeMismatch`) and blocks submit, just like a native input. An explicit `error` still takes priority. When a submit is blocked or `reportValidity()` fails, all four components now move focus to the inner control (the trigger for the date picker), so the browser can show its validation message there. Before, only `error` and `required` counted, and the browser had nothing to focus or point at.
