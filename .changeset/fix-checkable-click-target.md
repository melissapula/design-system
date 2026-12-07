---
'@mfp-design-system/checkbox': patch
'@mfp-design-system/switch': patch
'@mfp-design-system/radio': patch
---

Make the whole control clickable, and validate standalone radios. Clicking the box of `mfp-checkbox`, the track of `mfp-switch` or the ring of `mfp-radio` now toggles it, so a checkbox without a label can be used with a mouse. Before, only the label text responded. The `label` part is now a `<span>` inside one `<label>` that wraps the input, the visual control and the text; the part name is unchanged. A standalone `mfp-radio required` now blocks form submit until a radio with its name is checked, like a native radio. Selecting a radio also works when its `name` contains characters such as quotes.
