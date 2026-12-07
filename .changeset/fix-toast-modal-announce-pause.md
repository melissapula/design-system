---
'@mfp-design-system/toast': patch
---

Make toasts usable over a modal, announce them reliably, and pause them on hover or focus.

- The `showToast()` container is now a manual popover, so it renders above page content. A modal dialog makes everything outside it inert, popovers included, so while a modal dialog has focus the container moves inside that dialog and moves back when it closes. Toasts can then be seen and dismissed over an open `<mfp-modal>`.
- The container and its live regions are created when the module loads, not together with the first toast, which screen readers often skipped. Error toasts go to an assertive region and the rest to a polite one, and a toast inside a live region no longer adds its own `role="status"`. A toast used on its own gets `role="alert"` for errors and `role="status"` otherwise.
- The `duration` timer pauses while the pointer is over the toast or focus is inside it, and resumes with the time that was left. Changing `duration` after the toast is shown restarts the timer.
