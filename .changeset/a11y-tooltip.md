---
'@mfp-design-system/tooltip': patch
---

Screen readers now announce the tooltip text. `aria-describedby` on the trigger used to point at the bubble inside the shadow root, which an IDREF cannot reach; it now points at a visually hidden element the tooltip inserts right after the trigger and keeps in step with `content`. The visible bubble is `aria-hidden`, and `::part(bubble)` is unchanged.
