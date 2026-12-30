# @mfp-design-system/angular

## 0.5.0

### Minor Changes

- c74be78: Apps now bundle only the wrappers they import. Each element package has its own entry point, such as `@mfp-design-system/angular/input` or `@mfp-design-system/angular/nav`, and the package is marked `"sideEffects": false`, so imports from `@mfp-design-system/angular` are tree-shaken too. Previously, importing any wrapper bundled every element package. Existing imports keep working unchanged.

## 0.4.1

### Patch Changes

- Updated dependencies [058252b]
- Updated dependencies [39381bc]
    - @mfp-design-system/nav@5.3.1
    - @mfp-design-system/tooltip@5.0.5

## 0.4.0

### Minor Changes

- 7a8826c: New **`@mfp-design-system/multi-select`** package: `<mfp-multi-select>` lets the user pick any number of options from a popup list of checkable options, with each pick shown as a removable chip.

    ```html
    <mfp-multi-select label="Frameworks" name="frameworks">
        <option value="lit" selected>Lit</option>
        <option value="vue">Vue</option>
    </mfp-multi-select>
    ```

    `value` is a `string[]` property. It is form-associated and submits one entry per selected value under `name`, like `<select multiple>`; `required`, `error`, `form.reset()` and disabled fieldsets work as on the other form controls. Keyboard: arrow keys, `Home` / `End`, `Space` / `Enter` to toggle, `Escape` to close. `change` fires with `event.detail.value`.

    `@mfp-design-system/all` re-exports it, `@mfp-design-system/angular` adds `MfpMultiSelectComponent` to `MFP_FORM_CONTROLS` with a `string[]` model, and `@mfp-design-system/react` adds `MfpMultiSelect`.

### Patch Changes

- Updated dependencies [25ecffc]
- Updated dependencies [aac0b8c]
- Updated dependencies [c1d2199]
- Updated dependencies [c023cc4]
- Updated dependencies [7a8826c]
    - @mfp-design-system/avatar@5.0.4
    - @mfp-design-system/radio@5.1.4
    - @mfp-design-system/select@7.0.5
    - @mfp-design-system/stepper@5.2.1
    - @mfp-design-system/multi-select@0.1.0
    - @mfp-design-system/form-field@7.0.4

## 0.3.0

### Minor Changes

- 9fcca91: Every built-in English string is now a property, so pages in other languages can translate it. The defaults are unchanged.
    - `<mfp-alert>` and `<mfp-toast>`: `dismiss-label` (`'Dismiss'`). `showToast()` takes `dismissLabel`.
    - `<mfp-modal>`: `close-label` (`'Close'`).
    - `<mfp-nav-bar>`: `open-menu-label` (`'Open menu'`) and `close-menu-label` (`'Close menu'`).
    - `<mfp-side-nav>`: `label` (`'Side navigation'`), `menu-label` (`'Open navigation'`) and `drawer-label` (`'Navigation'`).
    - `<mfp-date-picker>`: `calendar-label` (`'Choose date'`), `previous-month-label` and `next-month-label`.
    - `<mfp-stepper>`: `completed-label`, `current-label` and `error-label`, the status words read after each step's label (`'completed'`, `'in progress'`, `'error'`).

    The Angular wrappers accept the same inputs.

### Patch Changes

- Updated dependencies [9fcca91]
- Updated dependencies [265ea74]
- Updated dependencies [cf012f1]
    - @mfp-design-system/alert@5.2.0
    - @mfp-design-system/toast@5.1.0
    - @mfp-design-system/modal@7.2.0
    - @mfp-design-system/nav@5.3.0
    - @mfp-design-system/date-picker@1.1.0
    - @mfp-design-system/stepper@5.2.0
    - @mfp-design-system/button@7.0.5
    - @mfp-design-system/icon-button@7.1.2
    - @mfp-design-system/input@7.0.4
    - @mfp-design-system/select@7.0.4
    - @mfp-design-system/textarea@5.0.4
    - @mfp-design-system/checkbox@7.0.4
    - @mfp-design-system/switch@7.0.4
    - @mfp-design-system/radio@5.1.3
    - @mfp-design-system/progress@0.1.3
    - @mfp-design-system/tabs@5.0.5
    - @mfp-design-system/spinner@5.0.4
    - @mfp-design-system/accordion@6.0.3
    - @mfp-design-system/avatar@5.0.3
    - @mfp-design-system/badge@5.0.4
    - @mfp-design-system/card@7.0.3
    - @mfp-design-system/divider@5.0.3
    - @mfp-design-system/footer@5.0.4
    - @mfp-design-system/form-field@7.0.4
    - @mfp-design-system/layout@1.1.1
    - @mfp-design-system/tooltip@5.0.4

## 0.2.1

### Patch Changes

- 5079bab: `<mfp-side-nav>` now works on phones. Below `breakpoint` (default 768px, measured against the viewport; 0 disables it) it collapses to a menu button, and its header, items and footer open in a drawer over the page. Before, it kept its 240px width, which left 135px of a 375px screen for content.

    The drawer is a native modal `<dialog>`, so focus stays inside while it is open. It closes on Escape, a backdrop click, choosing an item or `close()`, then returns focus to the menu button and fires `close`. New API: `breakpoint`, `open`, `show()`, `close()`, the `close` event, and the `toggle` and `drawer` CSS parts. Apps with their own menu button can hide the built-in one with `::part(toggle)`.

- 16e436f: `dismissible="false"` in HTML now turns dismissal off. `dismissible` was a Boolean attribute defaulting to true, and a Boolean attribute can only turn a property on, so there was no way to disable it from markup. The attribute now reads `"false"` as false and anything else, or no attribute, as true. Setting the property from JavaScript or a framework binding works as before.
- Updated dependencies [5079bab]
- Updated dependencies [bdce5f3]
- Updated dependencies [f1e63e7]
- Updated dependencies [550b66d]
- Updated dependencies [14d3724]
- Updated dependencies [58ec1fb]
- Updated dependencies [16e436f]
- Updated dependencies [83d0d4c]
- Updated dependencies [ce787c2]
- Updated dependencies [5b04ce9]
- Updated dependencies [904ebd5]
    - @mfp-design-system/nav@5.2.0
    - @mfp-design-system/stepper@5.1.0
    - @mfp-design-system/tabs@5.0.4
    - @mfp-design-system/badge@5.0.4
    - @mfp-design-system/footer@5.0.4
    - @mfp-design-system/form-field@7.0.4
    - @mfp-design-system/layout@1.1.1
    - @mfp-design-system/modal@7.1.1
    - @mfp-design-system/toast@5.0.4
    - @mfp-design-system/button@7.0.4
    - @mfp-design-system/icon-button@7.1.1
    - @mfp-design-system/tooltip@5.0.4
    - @mfp-design-system/accordion@6.0.3
    - @mfp-design-system/alert@5.1.0
    - @mfp-design-system/avatar@5.0.3
    - @mfp-design-system/card@7.0.3
    - @mfp-design-system/checkbox@7.0.3
    - @mfp-design-system/date-picker@1.0.3
    - @mfp-design-system/divider@5.0.3
    - @mfp-design-system/input@7.0.3
    - @mfp-design-system/progress@0.1.2
    - @mfp-design-system/radio@5.1.2
    - @mfp-design-system/select@7.0.3
    - @mfp-design-system/spinner@5.0.3
    - @mfp-design-system/switch@7.0.3
    - @mfp-design-system/textarea@5.0.3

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
