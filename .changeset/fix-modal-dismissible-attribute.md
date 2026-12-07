---
'@mfp-design-system/modal': patch
'@mfp-design-system/angular': patch
---

`dismissible="false"` in HTML now turns dismissal off. `dismissible` was a Boolean attribute defaulting to true, and a Boolean attribute can only turn a property on, so there was no way to disable it from markup. The attribute now reads `"false"` as false and anything else, or no attribute, as true. Setting the property from JavaScript or a framework binding works as before.
