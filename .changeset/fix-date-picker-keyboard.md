---
'@mfp-design-system/date-picker': patch
---

Fix three keyboard bugs in the date picker's calendar. Enter or Space on the Previous month and Next month buttons now changes the month instead of selecting the focused day and closing the calendar. PageUp and PageDown keep the day within the target month, so January 31 moves to February 28 instead of March 3. Arrow keys, Home, End and the page keys stop at `min` and `max` instead of moving focus onto a disabled day, where it got lost.
