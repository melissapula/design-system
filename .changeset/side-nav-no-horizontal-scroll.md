---
'@mfp-design-system/nav': patch
---

`mfp-side-nav` no longer shows a horizontal scrollbar when its items fit. Vertical nav items are now `box-sizing: border-box`, so their padding stays inside the full-width row instead of making each item 24px wider than the column.
