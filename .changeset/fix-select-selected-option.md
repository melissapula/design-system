---
'@mfp-design-system/select': patch
---

Honor `<option selected>`. When `value` is empty, `mfp-select` now shows the option marked `selected`, or the first option when there is no placeholder, and sets `value` to match, so the form submits what is shown. A form reset also returns to that option. Before, the select showed blank and submitted an empty value. An explicit `value` still wins, and a placeholder still keeps the value empty.
