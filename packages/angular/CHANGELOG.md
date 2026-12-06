# @mfp-design-system/angular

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
