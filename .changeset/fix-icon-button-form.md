---
'@mfp-design-system/icon-button': minor
---

Make `type="submit"` and `type="reset"` work. `<mfp-icon-button>` is now form-associated like `<mfp-button>`: clicking it submits or resets its enclosing `<form>`, and a new read-only `form` property returns that form. Before, the inner `<button>` sat in the shadow root with no form owner, so these types did nothing. A missing `label` no longer renders an empty `aria-label`, and its console warning fires once per element instead of on every update.
