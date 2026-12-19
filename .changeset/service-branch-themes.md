---
'@mfp-design-system/tokens': minor
---

Add six themes in the colors of the U.S. armed services, named for their colors: `onyx-gold` (Army), `scarlet-gold` (Marine Corps), `midnight-gold` (Navy), `ultramarine` (Air Force), `graphite` (Space Force) and `crimson-blue` (Coast Guard).

Every color theme now also ships as a scoped file, `@mfp-design-system/tokens/themes/scoped/<name>`, whose block is `:root[data-theme="<name>"]`. Load several and switch by setting `data-theme` on `<html>`, with no download when switching. The unscoped files are unchanged.
