---
'@mfp-design-system/accordion': patch
'@mfp-design-system/alert': patch
'@mfp-design-system/avatar': patch
'@mfp-design-system/badge': patch
'@mfp-design-system/button': patch
'@mfp-design-system/card': patch
'@mfp-design-system/checkbox': patch
'@mfp-design-system/date-picker': patch
'@mfp-design-system/divider': patch
'@mfp-design-system/footer': patch
'@mfp-design-system/form-field': patch
'@mfp-design-system/icon-button': patch
'@mfp-design-system/input': patch
'@mfp-design-system/layout': patch
'@mfp-design-system/modal': patch
'@mfp-design-system/nav': patch
'@mfp-design-system/progress': patch
'@mfp-design-system/radio': patch
'@mfp-design-system/select': patch
'@mfp-design-system/spinner': patch
'@mfp-design-system/stepper': patch
'@mfp-design-system/switch': patch
'@mfp-design-system/tabs': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/toast': patch
'@mfp-design-system/tooltip': patch
---

Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.
