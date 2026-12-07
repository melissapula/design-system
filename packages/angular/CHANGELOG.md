# @mfp-design-system/angular

## 0.2.0

### Minor Changes

- 4311a45: Expose the layout attributes as properties. `<mfp-container>` (`size`), `<mfp-row>` (`gap`, `wrap`, `align`, `justify`) and `<mfp-col>` (`span`, `align`) now declare them as reflected properties, so they appear in the Custom Elements Manifest and the framework wrappers. In Angular, `MfpContainerComponent`, `MfpRowComponent` and `MfpColComponent` gain matching inputs, so `<mfp-col [span]="6">` compiles; before, it failed with NG8002. In React, the props are typed from the element class, so `<MfpCol span={6} />` is now typed. `span` is a number (`1` to `12`); the attribute form `span="6"` works as before.
- bdf2531: Clean up roles and landmarks.
    - `<mfp-nav-bar>`: the items' wrapper no longer carries a second `role="navigation"` inside the `<nav>`, so screen readers list one landmark instead of two. A new `label` property names that landmark (default `"Main"`), so two bars on one page can be told apart. `MfpNavBarComponent` in `@mfp-design-system/angular` gains the matching `label` input.
    - `<mfp-alert>`: `info` and `success` now use `role="status"`, which waits for a pause in speech. `warning` and `error` keep `role="alert"`, which interrupts.
    - `<mfp-avatar>`: the initials and the placeholder icon now have `role="img"`, so their `aria-label` is allowed and read. Changing `src` after an image failed no longer schedules a second update.
    - `<mfp-divider>`: a vertical divider now has `aria-orientation="vertical"`.
    - `<mfp-spinner>`: the label is now visually hidden text inside the `role="status"` element instead of an `aria-label` on it, because a live region announces its text, not its `aria-label`.

- f4489f0: Add a `label` property for the dialog's accessible name, and stop accidental closes.
    - `label` sets `aria-label` on the native `<dialog>`, so screen readers can announce a title when it opens. Without it, the dialog points `aria-labelledby` at the header wrapper. The Angular `mfp-modal` wrapper gets a matching `label` input.
    - A backdrop click closes the dialog only when the press both starts and ends on the backdrop. Before, a drag that started inside the dialog (selecting text, say) and ended outside closed it in Chromium and WebKit.
    - `dismissible` set to false now also keeps the dialog open on Escape, including repeated presses, and no `cancel` event fires. Before, it only blocked backdrop clicks.

### Patch Changes

- Updated dependencies [4311a45]
- Updated dependencies [bdf2531]
- Updated dependencies [f290743]
- Updated dependencies [ad0f5f5]
- Updated dependencies [1c5ed29]
- Updated dependencies [b6a1d5a]
- Updated dependencies [33b1f50]
- Updated dependencies [cefbd32]
- Updated dependencies [0433ffa]
- Updated dependencies [19067bc]
- Updated dependencies [ed28f23]
- Updated dependencies [e93d601]
- Updated dependencies [f4489f0]
- Updated dependencies [aa4d7de]
- Updated dependencies [9722b0f]
- Updated dependencies [7c41d8c]
- Updated dependencies [a7b9e4f]
- Updated dependencies [3941992]
- Updated dependencies [269d77e]
- Updated dependencies [a35ed1d]
- Updated dependencies [d8e24e5]
    - @mfp-design-system/layout@1.1.0
    - @mfp-design-system/nav@5.1.0
    - @mfp-design-system/alert@5.1.0
    - @mfp-design-system/avatar@5.0.3
    - @mfp-design-system/divider@5.0.3
    - @mfp-design-system/spinner@5.0.3
    - @mfp-design-system/accordion@6.0.3
    - @mfp-design-system/card@7.0.3
    - @mfp-design-system/checkbox@7.0.3
    - @mfp-design-system/switch@7.0.3
    - @mfp-design-system/radio@5.1.2
    - @mfp-design-system/date-picker@1.0.3
    - @mfp-design-system/form-field@7.0.3
    - @mfp-design-system/input@7.0.3
    - @mfp-design-system/textarea@5.0.3
    - @mfp-design-system/select@7.0.3
    - @mfp-design-system/icon-button@7.1.0
    - @mfp-design-system/modal@7.1.0
    - @mfp-design-system/stepper@5.0.3
    - @mfp-design-system/tabs@5.0.3
    - @mfp-design-system/toast@5.0.3
    - @mfp-design-system/tooltip@5.0.3
    - @mfp-design-system/footer@5.0.3
    - @mfp-design-system/badge@5.0.3
    - @mfp-design-system/button@7.0.3
    - @mfp-design-system/progress@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [82e877a]
    - @mfp-design-system/accordion@6.0.2
    - @mfp-design-system/alert@5.0.2
    - @mfp-design-system/avatar@5.0.2
    - @mfp-design-system/badge@5.0.2
    - @mfp-design-system/button@7.0.2
    - @mfp-design-system/card@7.0.2
    - @mfp-design-system/checkbox@7.0.2
    - @mfp-design-system/date-picker@1.0.2
    - @mfp-design-system/divider@5.0.2
    - @mfp-design-system/footer@5.0.2
    - @mfp-design-system/form-field@7.0.2
    - @mfp-design-system/icon-button@7.0.2
    - @mfp-design-system/input@7.0.2
    - @mfp-design-system/layout@1.0.2
    - @mfp-design-system/modal@7.0.2
    - @mfp-design-system/nav@5.0.2
    - @mfp-design-system/progress@0.1.1
    - @mfp-design-system/radio@5.1.1
    - @mfp-design-system/select@7.0.2
    - @mfp-design-system/spinner@5.0.2
    - @mfp-design-system/stepper@5.0.2
    - @mfp-design-system/switch@7.0.2
    - @mfp-design-system/tabs@5.0.2
    - @mfp-design-system/textarea@5.0.2
    - @mfp-design-system/toast@5.0.2
    - @mfp-design-system/tooltip@5.0.2

## 0.1.0

### Minor Changes

- 8566856: New `@mfp-design-system/angular` package: standalone Angular wrappers for input, textarea, select, date-picker, checkbox, switch and radio. Each is a `ControlValueAccessor` for Reactive and template-driven forms, with disabled state and touched-on-blur, and needs no `CUSTOM_ELEMENTS_SCHEMA`. Supports Angular 21 and 22.
- dd24a52: Add Angular wrappers for every component that isn't a form control (`MfpTabsComponent`, `MfpModalComponent` and the rest, or all of them as `MFP_COMPONENTS`), so templates no longer need `CUSTOM_ELEMENTS_SCHEMA`. Inputs set the element's properties, typed from the element class; kebab-case events have camelCase outputs (`(mfpToggle)`, `(stepClick)`), and single-word events (`change`, `close`) are bound directly.
- 4b73ead: Add `MfpRadioGroupComponent`, a `ControlValueAccessor` wrapper for `<mfp-radio-group>`, and include it in `MFP_FORM_CONTROLS`. Bind `formControl`, `formControlName` or `ngModel` to the group; the model value is the checked radio's `value`.

### Patch Changes

- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [011de0a]
- Updated dependencies [1e0e6ec]
- Updated dependencies [5b25181]
- Updated dependencies [3e384c7]
- Updated dependencies [4b73ead]
    - @mfp-design-system/accordion@6.0.1
    - @mfp-design-system/avatar@5.0.1
    - @mfp-design-system/date-picker@1.0.1
    - @mfp-design-system/form-field@7.0.1
    - @mfp-design-system/stepper@5.0.1
    - @mfp-design-system/tabs@5.0.1
    - @mfp-design-system/toast@5.0.1
    - @mfp-design-system/tooltip@5.0.1
    - @mfp-design-system/progress@0.1.0
    - @mfp-design-system/alert@5.0.1
    - @mfp-design-system/badge@5.0.1
    - @mfp-design-system/button@7.0.1
    - @mfp-design-system/card@7.0.1
    - @mfp-design-system/checkbox@7.0.1
    - @mfp-design-system/divider@5.0.1
    - @mfp-design-system/footer@5.0.1
    - @mfp-design-system/icon-button@7.0.1
    - @mfp-design-system/input@7.0.1
    - @mfp-design-system/layout@1.0.1
    - @mfp-design-system/modal@7.0.1
    - @mfp-design-system/nav@5.0.1
    - @mfp-design-system/radio@5.1.0
    - @mfp-design-system/select@7.0.1
    - @mfp-design-system/spinner@5.0.1
    - @mfp-design-system/switch@7.0.1
    - @mfp-design-system/textarea@5.0.1
