---
'@mfp-design-system/checkbox': patch
'@mfp-design-system/switch': patch
'@mfp-design-system/radio': patch
'@mfp-design-system/input': patch
'@mfp-design-system/select': patch
'@mfp-design-system/textarea': patch
'@mfp-design-system/date-picker': patch
'@mfp-design-system/progress': patch
'@mfp-design-system/stepper': patch
'@mfp-design-system/tabs': patch
'@mfp-design-system/spinner': patch
---

Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.
