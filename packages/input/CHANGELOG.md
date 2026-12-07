# @mfp-design-system/input

## 7.0.4

### Patch Changes

- 265ea74: Calling `focus()` on the element now focuses the control inside it, instead of doing nothing. This also fixes `autofocus`, and lets the browser move focus to an invalid required checkbox or switch when a form submit is blocked.
- cf012f1: Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.

## 7.0.3

### Patch Changes

- 19067bc: Support form reset and disabled fieldsets, like native controls. `form.reset()` now puts each control back to the value or checked state it had when it was first added to the page, and the form value follows. Inside `<fieldset disabled>`, the inner control is disabled and the host looks disabled, while the public `disabled` property keeps whatever you set. Before, reset left user-entered values in place and a disabled fieldset left the controls editable. If your code relied on values surviving `form.reset()`, set them again after the reset. The date picker also closes its calendar when the form resets or the control becomes disabled.
- e93d601: Fire `input` once per keystroke. The host's `input` listeners now receive only the documented `CustomEvent` with `detail.value`. Before, the browser's own `InputEvent` also escaped the shadow root, so listeners ran twice and the second call had no `detail.value`. As a result, `inputType`, `data` and `isComposing` are no longer visible on the host's `input` event. Read `detail.value` or `event.target.value` instead.
- aa4d7de: Use native constraint validation and point the browser's message at the control. `mfp-input` and `mfp-textarea` now report the inner control's own validity, so `<mfp-input type="email" value="abc">` is invalid (`typeMismatch`) and blocks submit, just like a native input. An explicit `error` still takes priority. When a submit is blocked or `reportValidity()` fails, all four components now move focus to the inner control (the trigger for the date picker), so the browser can show its validation message there. Before, only `error` and `required` counted, and the browser had nothing to focus or point at.
- a35ed1d: Fix dark-mode surfaces and replace hardcoded colors with semantic tokens.
    - New tokens `--color-background-inverse` (dark gray; light gray under the `dark` theme) and `--color-background-backdrop` (`rgba(0, 0, 0, 0.5)`).
    - Tooltip, the default toast and the `dark` footer use `--color-background-inverse`. Under the `dark` theme they now turn light, so they no longer disappear into the page (1:1 before) and the dark footer's text is 7.2:1 instead of 2.4:1. The dark footer therefore renders light in dark mode.
    - The `dark` theme's `--color-text-brand` is now a light tint of the loaded brand color instead of always blue, so warm themes keep warm brand text in dark mode.
    - The switch's unchecked track uses `--color-border-strong`, like checkbox and radio borders. The white thumb on the track goes from 1.5:1 to 2.5:1 in light mode and 4.8:1 in dark mode.
    - Focus and invalid rings on input, textarea, select and date-picker follow `--focus-ring-color` and `--color-status-error-solid` instead of fixed blue and red, so they match the theme. The modal backdrop uses `--color-background-backdrop`.

    The components still work with tokens 0.9.x: where `--color-background-inverse` is missing, tooltip, toast and the dark footer use `--color-text-default` for their surface, which flips with the 0.9 `dark` theme too.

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

## 0.2.0

### Minor Changes

- d681ffc: Add form-association via `ElementInternals`. All three components now participate in native HTML form submission.

    **`<mfp-button>`**
    - `static formAssociated = true`
    - `type="submit"` clicks call `form.requestSubmit()` (full native flow including the `submit` event and constraint validation)
    - `type="reset"` clicks call `form.reset()`
    - New `form` getter returns the associated `<form>` element

    **`<mfp-input>` and `<mfp-select>`**
    - `static formAssociated = true`
    - `setFormValue()` is called whenever `value` changes — the value is submitted with the form under the configured `name`
    - `setValidity()` reflects:
        - explicit `error` prop → `customError` with the message
        - `required` + empty `value` → `valueMissing`
    - Public `checkValidity()` and `reportValidity()` methods mirror the native HTMLInputElement / HTMLSelectElement methods

    **Why this matters**: you can now drop these into a real `<form>` and submit it the way the browser expects — `formData.get('email')` works, native required-field validation works, the form's `submit` event fires correctly.

    The "Known limitations" form-submission paragraph has been removed from each README and replaced with a "Forms" section showing usage.

## 0.1.0

### Minor Changes

- f8c81dc: Initial release of `@mfp-design-system/input` — a Lit-based `<mfp-input>` web component.

    **Types**: `text`, `email`, `password`, `number`, `search`, `tel`, `url` (via the `type` attribute).
    **Sizes**: `sm`, `md` (default), `lg`.
    **States**: `disabled`, `readonly`, `required`, `invalid` (auto-derived from `error`).

    **Props**: `value`, `name`, `label`, `placeholder`, `hint`, `error`.

    **Events**: `input` and `change` are re-dispatched as `CustomEvent` from the host with `event.detail.value`.

    **Slots**: `prefix` and `suffix` for icons/units/buttons inside the input chrome.

    **Shadow parts** exposed for styling overrides: `label`, `control`, `input`, `hint`, `error`.

    **Styling**: built on `@mfp-design-system/tokens` CSS variables (`--color-*`, `--size-spacing-*`, `--font-*`, `--motion-*`) with fallbacks so the component looks reasonable without tokens loaded.

    **Accessibility**: proper `<label for>` wiring with auto-generated unique ids, `aria-invalid` and `aria-describedby` for hint/error association, `role="alert"` on error messages so screen readers announce them, focus ring uses `--color-status-info-solid`, respects `prefers-reduced-motion`.

    **Tokens** is declared as an optional peer dependency.

    **Known limitation** (shared with `@mfp-design-system/button`): does not yet participate in HTML form submission via `ElementInternals`. Listen for `input`/`change` events on the host instead. Both Button and Input will get form-association support together in a future release.
