# @mfp-design-system/react

## 0.2.1

### Patch Changes

- Updated dependencies [058252b]
- Updated dependencies [39381bc]
    - @mfp-design-system/nav@5.3.1
    - @mfp-design-system/tooltip@5.0.5

## 0.2.0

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

## 0.1.4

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

## 0.1.3

### Patch Changes

- 5079bab: `<mfp-side-nav>` now works on phones. Below `breakpoint` (default 768px, measured against the viewport; 0 disables it) it collapses to a menu button, and its header, items and footer open in a drawer over the page. Before, it kept its 240px width, which left 135px of a 375px screen for content.

    The drawer is a native modal `<dialog>`, so focus stays inside while it is open. It closes on Escape, a backdrop click, choosing an item or `close()`, then returns focus to the menu button and fires `close`. New API: `breakpoint`, `open`, `show()`, `close()`, the `close` event, and the `toggle` and `drawer` CSS parts. Apps with their own menu button can hide the built-in one with `::part(toggle)`.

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

## 0.1.2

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

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.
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

- 9e22856: New `@mfp-design-system/react` package: React components for every mfp custom element, generated from the Custom Elements Manifests with `@lit/react`. Props are set as element properties, each public event becomes a typed `on` + PascalCase prop (`onChange`, `onMfpToggle`), and each component exports its props type. Supports React 17, 18 and 19.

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
