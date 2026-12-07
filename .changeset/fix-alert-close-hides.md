---
'@mfp-design-system/alert': minor
---

Dismissing an alert now hides it instead of removing it. The dismiss button used to call `this.remove()`, taking a node out from under React or Angular, which still thought they owned it. Now the `close` event is cancelable: if no listener calls `preventDefault()`, the alert sets its own `hidden` attribute and stays in the DOM. To control visibility yourself, call `preventDefault()` in your `close` handler and remove the alert from your state, or bind `hidden`. Code that relied on the alert leaving the DOM (for example `querySelector('mfp-alert')` returning `null` after dismissal) should check `hidden` instead.
