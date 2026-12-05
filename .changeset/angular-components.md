---
'@mfp-design-system/angular': minor
---

Add Angular wrappers for every component that isn't a form control (`MfpTabsComponent`, `MfpModalComponent` and the rest, or all of them as `MFP_COMPONENTS`), so templates no longer need `CUSTOM_ELEMENTS_SCHEMA`. Inputs set the element's properties, typed from the element class; kebab-case events have camelCase outputs (`(mfpToggle)`, `(stepClick)`), and single-word events (`change`, `close`) are bound directly.
