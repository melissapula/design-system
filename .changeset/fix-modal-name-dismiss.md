---
'@mfp-design-system/modal': minor
'@mfp-design-system/angular': minor
---

Add a `label` property for the dialog's accessible name, and stop accidental closes.

- `label` sets `aria-label` on the native `<dialog>`, so screen readers can announce a title when it opens. Without it, the dialog points `aria-labelledby` at the header wrapper. The Angular `mfp-modal` wrapper gets a matching `label` input.
- A backdrop click closes the dialog only when the press both starts and ends on the backdrop. Before, a drag that started inside the dialog (selecting text, say) and ended outside closed it in Chromium and WebKit.
- `dismissible` set to false now also keeps the dialog open on Escape, including repeated presses, and no `cancel` event fires. Before, it only blocked backdrop clicks.
