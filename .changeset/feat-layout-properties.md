---
'@mfp-design-system/layout': minor
'@mfp-design-system/angular': minor
---

Expose the layout attributes as properties. `<mfp-container>` (`size`), `<mfp-row>` (`gap`, `wrap`, `align`, `justify`) and `<mfp-col>` (`span`, `align`) now declare them as reflected properties, so they appear in the Custom Elements Manifest and the framework wrappers. In Angular, `MfpContainerComponent`, `MfpRowComponent` and `MfpColComponent` gain matching inputs, so `<mfp-col [span]="6">` compiles; before, it failed with NG8002. In React, the props are typed from the element class, so `<MfpCol span={6} />` is now typed. `span` is a number (`1` to `12`); the attribute form `span="6"` works as before.
