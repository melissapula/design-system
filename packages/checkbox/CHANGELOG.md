# @mfp-design-system/checkbox

## 7.0.4

### Patch Changes

- 265ea74: Calling `focus()` on the element now focuses the control inside it, instead of doing nothing. This also fixes `autofocus`, and lets the browser move focus to an invalid required checkbox or switch when a form submit is blocked.
- cf012f1: Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.

## 7.0.3

### Patch Changes

- b6a1d5a: Make the whole control clickable, and validate standalone radios. Clicking the box of `mfp-checkbox`, the track of `mfp-switch` or the ring of `mfp-radio` now toggles it, so a checkbox without a label can be used with a mouse. Before, only the label text responded. The `label` part is now a `<span>` inside one `<label>` that wraps the input, the visual control and the text; the part name is unchanged. A standalone `mfp-radio required` now blocks form submit until a radio with its name is checked, like a native radio. Selecting a radio also works when its `name` contains characters such as quotes.
- 19067bc: Support form reset and disabled fieldsets, like native controls. `form.reset()` now puts each control back to the value or checked state it had when it was first added to the page, and the form value follows. Inside `<fieldset disabled>`, the inner control is disabled and the host looks disabled, while the public `disabled` property keeps whatever you set. Before, reset left user-entered values in place and a disabled fieldset left the controls editable. If your code relied on values surviving `form.reset()`, set them again after the reset. The date picker also closes its calendar when the form resets or the control becomes disabled.
- d8e24e5: Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.

## 7.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 7.0.1

### Patch Changes

- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 7.0.0

### Patch Changes

- 3187544: Components that previously rendered their surface background using the **primitive** `--color-neutral-0` token (hard-coded to `#ffffff`) now use the **semantic** `--color-background-default` instead. This means they correctly follow the active theme/mode — in particular, they no longer stay stark white when the new `dark` theme is applied.

    Affected surfaces:
    - Button / icon-button — `secondary` variant background
    - Input / textarea / select / date-picker — control field background
    - Checkbox / radio — unchecked box background
    - Accordion — item background
    - Stepper — pending and current step circle backgrounds

    Visible effect: in light mode, these components look identical (since `--color-background-default` resolves to `#ffffff` in the default light tokens). In dark mode, they now correctly flip to the dark surface color instead of staying white. Apps that explicitly relied on the `var(--color-neutral-0)` value internally are unaffected — the primitive token is still `#ffffff`; only the components' consumption changed.

    Color-on-colored-background uses of `--color-neutral-0` (e.g. the white text on the danger button, on the toast solid background, on the completed/error stepper circles) are intentionally unchanged — those should stay white in both modes.

    Also: `<mfp-select>`, `<mfp-input>`, and `<mfp-textarea>` now declare `color-scheme: light dark` on their internal native form element. This makes browser-rendered chrome (the native `<select>` option-list popup, autofill background, spell-check underlines, scrollbars on textarea) follow the page's color-scheme. Previously the select's dropdown stayed OS-default light even when the page was in dark mode, because color-scheme inherited from `<html>` doesn't always reach native form controls inside a shadow DOM.

- Updated dependencies [3187544]
    - @mfp-design-system/tokens@0.9.0

## 6.0.0

### Patch Changes

- 099729f: **Batch 1: Forms & actions — migrated to semantic tokens.**

    Internal CSS changes only. No public API surface changed, no visual change at default theme values, just a switch from primitive tokens (or hardcoded values) to the semantic vocabulary added in `@mfp-design-system/tokens@0.7.0`. Consumers re-themeing via CSS custom properties get richer override hooks.

    Specifically across these 9 packages:
    - `outline: 2px solid var(--color-brand-primary); outline-offset: 2px` → `var(--focus-ring-*)` tokens (eliminates 11 inlined focus rings)
    - `border: 1px solid …` → `border: var(--size-border-width-thin) solid …`
    - `border-radius: var(--size-radius-md)` → `var(--radius-control)`
    - `min-height: 40/32/48px` → `var(--size-control-{md,sm,lg})`
    - `width/height: 40/32/48px` (icon-button) → `var(--size-control-{md,sm,lg})`
    - `font-size: 20/16/24px` (icon-button) → `var(--size-icon-{md,sm,lg})`
    - `opacity: 0.5` and `opacity: 0.6` → `var(--opacity-disabled)` (standardized — was 0.5 for most, 0.6 for input/select/textarea drift)
    - `gap: var(--size-spacing-2)` → `var(--space-inline-sm)` etc.
    - `padding: var(--size-spacing-N)` → `var(--space-component-{xs,sm,md,lg})` where intent is component padding
    - label `font-size: var(--font-size-sm)` → `var(--text-label)`
    - hint/error `font-size: var(--font-size-sm)` → `var(--text-body-sm)`
    - button label `font-size: var(--font-size-sm)` → `var(--text-button)` / `var(--text-body-lg)`
    - switch thumb `box-shadow: var(--shadow-sm)` → `var(--elevation-raised)`

    All fallback values preserved so apps still loading older `@mfp-design-system/tokens` versions render correctly.

- Updated dependencies [6f8aec7]
    - @mfp-design-system/tokens@0.8.0

## 5.0.0

### Patch Changes

- Updated dependencies [267cebf]
    - @mfp-design-system/tokens@0.7.0

## 4.0.0

### Patch Changes

- Updated dependencies [4c41382]
    - @mfp-design-system/tokens@0.6.0

## 3.0.0

### Patch Changes

- Updated dependencies [67b5fd0]
    - @mfp-design-system/tokens@0.5.0

## 2.0.0

### Patch Changes

- Updated dependencies [d78d5ff]
    - @mfp-design-system/tokens@0.4.0

## 1.0.0

### Patch Changes

- a039a63: Add theme system — apps can override brand colors with a single import.

    **Tokens (minor)**
    - New semantic brand layer: `--color-brand-primary`, `--color-brand-primary-hover`, `--color-brand-primary-fg`, `--color-brand-primary-subtle`, `--color-brand-primary-emphasis`. Defaults reference the existing blue ramp so the default look is unchanged.
    - Five named themes ship as subpath exports — each is a small CSS file:
        - `@mfp-design-system/tokens/themes/blue` — explicit default
        - `@mfp-design-system/tokens/themes/warm` — terracotta + cream/brown palette (chrissys-studio)
        - `@mfp-design-system/tokens/themes/orange` — Tailwind orange-500 (garage-sales)
        - `@mfp-design-system/tokens/themes/earth` — warm neutrals + blue accent (lessonforge)
        - `@mfp-design-system/tokens/themes/portfolio` — navy primary (melissapula.io)
    - Status colors (`--color-status-success-*`, `--color-status-error-*`, etc.) stay universal — green-for-success and red-for-error don't change per brand.
    - README adds a Themes section with the full usage / authoring guide.

    **Components (patch)**

    Button, IconButton, Input, Select, Checkbox, Switch, Modal now consume the brand semantic layer instead of `--color-status-info-solid`:
    - Primary button background → `var(--color-brand-primary)`
    - Focus rings → `var(--color-brand-primary)`
    - Checkbox/Switch checked state → `var(--color-brand-primary)`
    - Switch thumb + checkbox glyph → `var(--color-brand-primary-fg)`

    The defaults still resolve to blue, so apps that don't load a theme see no visual change. Apps that DO load a theme automatically get re-themed components — no per-app component overrides needed.

    **Adopting a theme in your app**

    ```ts
    import '@mfp-design-system/tokens/css';
    import '@mfp-design-system/tokens/themes/warm';
    ```

    That's it — every primary button, focus ring, and checked state across the app now uses the warm palette.

- Updated dependencies [a039a63]
    - @mfp-design-system/tokens@0.3.0

## 0.1.0

### Minor Changes

- e157249: Initial release of `@mfp-design-system/checkbox` — `<mfp-checkbox>` web component.
    - Standard checkbox states: `checked`, `indeterminate`, `disabled`, `required`
    - `name`/`value` for native form submission
    - Form-associated via `ElementInternals` — submits `value` when checked, reports `valueMissing` when required and unchecked
    - `checkValidity()` / `reportValidity()` public methods
    - Default slot for rich label content (use the `label` attribute for plain text)
    - Visible focus ring, `aria-checked` (incl. `"mixed"` for indeterminate), `prefers-reduced-motion`
    - Shadow parts: `box`, `label`
    - Ships with a 7-test suite covering toggle, form submission, validity, and indeterminate state
