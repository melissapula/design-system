---
'@mfp-design-system/card': patch
---

Render the footer divider and padding. The footer wrapper was `display: contents`, which has no box, so its top border and `padding-top` were silently dropped. It is now a column flex box with the card's gap, so slotted footer content lays out as before, with the divider and spacing above it. `padding="none"` still removes the footer's padding but keeps the divider.
