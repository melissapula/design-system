---
'@mfp-design-system/stepper': patch
---

Fixes the Lit "change-in-update" development warning. The stepper now measures an orientation change before rendering, so it renders once instead of twice.
