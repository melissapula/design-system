---
'@mfp-design-system/tooltip': patch
---

Top and bottom tooltips stay inside the viewport. When the bubble would run past (or touch) the edge of the screen, for example on a trigger near the edge of a 375px phone screen, it slides sideways to keep 8px of space, and it is never wider than the viewport minus that space. It does not flip to the other side.
