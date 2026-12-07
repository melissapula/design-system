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

Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.
