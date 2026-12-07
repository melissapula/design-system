---
'@mfp-design-system/input': patch
'@mfp-design-system/textarea': patch
---

Fire `input` once per keystroke. The host's `input` listeners now receive only the documented `CustomEvent` with `detail.value`. Before, the browser's own `InputEvent` also escaped the shadow root, so listeners ran twice and the second call had no `detail.value`. As a result, `inputType`, `data` and `isComposing` are no longer visible on the host's `input` event. Read `detail.value` or `event.target.value` instead.
