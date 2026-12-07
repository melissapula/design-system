# @mfp-design-system/textarea

## 5.0.4

### Patch Changes

- 265ea74: Calling `focus()` on the element now focuses the control inside it, instead of doing nothing. This also fixes `autofocus`, and lets the browser move focus to an invalid required checkbox or switch when a form submit is blocked.
- cf012f1: Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.

## 5.0.3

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

## 5.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 5.0.1

### Patch Changes

- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 5.0.0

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

## 4.0.0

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

## 3.0.0

### Patch Changes

- Updated dependencies [267cebf]
    - @mfp-design-system/tokens@0.7.0

## 2.0.0

### Patch Changes

- Updated dependencies [4c41382]
    - @mfp-design-system/tokens@0.6.0

## 1.0.0

### Patch Changes

- Updated dependencies [67b5fd0]
    - @mfp-design-system/tokens@0.5.0

## 0.1.2

### Patch Changes

- 2bae290: Fix: the native resize handle on `<mfp-textarea>` appeared OUTSIDE the bordered `.control` wrapper, sitting in the page background to the bottom-right of the visible field.

    Root cause: shadow DOM doesn't inherit the consuming app's global `box-sizing: border-box`. The inner `<textarea>` had `width: 100%` + padding without `box-sizing` set, so the element box overflowed its `.control` container horizontally. The native resize handle (rendered at the bottom-right of the element) ended up outside the bordered area.

    Fix: explicitly set `box-sizing: border-box` on the inner `<textarea>`. Regression test added that asserts `textarea.offsetWidth <= control.offsetWidth`.

## 0.1.1

### Patch Changes

- 3de0a25: Widen `@mfp-design-system/tokens` peer-dependency range to `^0.4.0` to match the rest of the package family. Ten packages had drifted on `^0.2.0`, preventing installation alongside other DS components in apps consuming the current `tokens@0.4.x`.

    No behavior change — pure metadata fix.

## 0.1.0

### Minor Changes

- 21fcdaf: Add 10 new components, rounding out the set needed across all five consumer apps. Each follows the established patterns: Lit element, design tokens with fallbacks, themeable, Storybook stories, test suite, README, optional tokens peer dep.
    - **`@mfp-design-system/textarea`** — multi-line text input mirroring `<mfp-input>`'s API; form-associated; label / hint / error / sizes / resize control.
    - **`@mfp-design-system/radio`** — single radio button; form-associated; group multiple by sharing a `name` (mutual exclusion handled internally).
    - **`@mfp-design-system/badge`** — pill/chip with `neutral` / `brand` / `success` / `warning` / `error` / `info` variants; outlined option.
    - **`@mfp-design-system/alert`** — banner with status icon + optional heading + optional dismiss button. Dispatches `close` event on dismiss.
    - **`@mfp-design-system/spinner`** — standalone loading indicator. Inherits `color` from container for trivial recoloring. `aria-label` for screen readers.
    - **`@mfp-design-system/divider`** — horizontal/vertical separator; optional centered label.
    - **`@mfp-design-system/avatar`** — image with initials fallback; sizes; circle/square shape; optional status dot (online/busy/away/offline).
    - **`@mfp-design-system/tooltip`** — anchor-based hover/focus tooltip with four placements. Auto-wires `aria-describedby` on first slotted child. Escape dismisses. CSS-only positioning (no flip).
    - **`@mfp-design-system/toast`** — programmatic `showToast({ message, variant, duration })` API. Auto-creates a fixed-position container in `document.body` on first call. Auto-dismiss with `duration: 0` for sticky.
    - **`@mfp-design-system/tabs`** — three elements: `<mfp-tabs>` orchestrator, `<mfp-tab>` triggers (slot=tab), `<mfp-tab-panel>` panels. Full keyboard navigation (arrows wrap, Home/End jump). ARIA tablist with selection-follows-focus.

    34 new tests pass alongside the existing 25 — total of 59 tests across all components.

    Storybook gets 10 new entries under Components/\* and they're all browsable under any of the 5 themes via the toolbar.
