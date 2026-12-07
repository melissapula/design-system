---
'@mfp-design-system/alert': minor
'@mfp-design-system/toast': minor
'@mfp-design-system/modal': minor
'@mfp-design-system/nav': minor
'@mfp-design-system/date-picker': minor
'@mfp-design-system/stepper': minor
'@mfp-design-system/angular': minor
---

Every built-in English string is now a property, so pages in other languages can translate it. The defaults are unchanged.

- `<mfp-alert>` and `<mfp-toast>`: `dismiss-label` (`'Dismiss'`). `showToast()` takes `dismissLabel`.
- `<mfp-modal>`: `close-label` (`'Close'`).
- `<mfp-nav-bar>`: `open-menu-label` (`'Open menu'`) and `close-menu-label` (`'Close menu'`).
- `<mfp-side-nav>`: `label` (`'Side navigation'`), `menu-label` (`'Open navigation'`) and `drawer-label` (`'Navigation'`).
- `<mfp-date-picker>`: `calendar-label` (`'Choose date'`), `previous-month-label` and `next-month-label`.
- `<mfp-stepper>`: `completed-label`, `current-label` and `error-label`, the status words read after each step's label (`'completed'`, `'in progress'`, `'error'`).

The Angular wrappers accept the same inputs.
