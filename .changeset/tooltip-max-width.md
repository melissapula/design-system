---
'@mfp-design-system/tooltip': patch
---

Fix `max-width` being ignored: a tooltip with long text now grows to its `max-width` instead of shrink-wrapping to the width of its trigger. `max-width` and `min-width` now measure the whole bubble, padding included, so a bubble kept inside a narrow viewport no longer overflows it by its padding. Tooltips with long text get wider and shorter; short labels are unchanged.
