---
'@mfp-design-system/date-picker': patch
---

Validate the date picker's value like a native date input. An impossible date such as `2024-02-30` is now invalid (`badInput`) instead of showing as March 1 while submitting `2024-02-30`, and years below 100 stay as given instead of becoming 19xx. A value before `min` or after `max` is now invalid (`rangeUnderflow` / `rangeOverflow`), so an out-of-range starting value no longer submits. The trigger is now described by the hint or error text, and the calendar grid is named by the month it shows.
