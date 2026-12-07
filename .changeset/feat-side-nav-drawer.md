---
'@mfp-design-system/nav': minor
'@mfp-design-system/react': patch
'@mfp-design-system/angular': patch
---

`<mfp-side-nav>` now works on phones. Below `breakpoint` (default 768px, measured against the viewport; 0 disables it) it collapses to a menu button, and its header, items and footer open in a drawer over the page. Before, it kept its 240px width, which left 135px of a 375px screen for content.

The drawer is a native modal `<dialog>`, so focus stays inside while it is open. It closes on Escape, a backdrop click, choosing an item or `close()`, then returns focus to the menu button and fires `close`. New API: `breakpoint`, `open`, `show()`, `close()`, the `close` event, and the `toggle` and `drawer` CSS parts. Apps with their own menu button can hide the built-in one with `::part(toggle)`.
