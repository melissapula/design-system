---
'@mfp-design-system/accordion': patch
---

A disabled accordion item can no longer be opened from the keyboard. Before, disabling only blocked the mouse: the header stayed in the Tab order and Enter or Space still toggled it. Its header now leaves the Tab order and ignores clicks, Enter and Space. Setting `open` from code still opens it.
