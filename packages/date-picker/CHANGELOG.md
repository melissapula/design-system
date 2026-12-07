# @mfp-design-system/date-picker

## 1.1.0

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

- 265ea74: Calling `focus()` on the element now focuses the control inside it, instead of doing nothing. This also fixes `autofocus`, and lets the browser move focus to an invalid required checkbox or switch when a form submit is blocked.
- cf012f1: Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.

## 1.0.3

### Patch Changes

- 33b1f50: Fix three keyboard bugs in the date picker's calendar. Enter or Space on the Previous month and Next month buttons now changes the month instead of selecting the focused day and closing the calendar. PageUp and PageDown keep the day within the target month, so January 31 moves to February 28 instead of March 3. Arrow keys, Home, End and the page keys stop at `min` and `max` instead of moving focus onto a disabled day, where it got lost.
- cefbd32: Validate the date picker's value like a native date input. An impossible date such as `2024-02-30` is now invalid (`badInput`) instead of showing as March 1 while submitting `2024-02-30`, and years below 100 stay as given instead of becoming 19xx. A value before `min` or after `max` is now invalid (`rangeUnderflow` / `rangeOverflow`), so an out-of-range starting value no longer submits. The trigger is now described by the hint or error text, and the calendar grid is named by the month it shows.
- 19067bc: Support form reset and disabled fieldsets, like native controls. `form.reset()` now puts each control back to the value or checked state it had when it was first added to the page, and the form value follows. Inside `<fieldset disabled>`, the inner control is disabled and the host looks disabled, while the public `disabled` property keeps whatever you set. Before, reset left user-entered values in place and a disabled fieldset left the controls editable. If your code relied on values surviving `form.reset()`, set them again after the reset. The date picker also closes its calendar when the form resets or the control becomes disabled.
- aa4d7de: Use native constraint validation and point the browser's message at the control. `mfp-input` and `mfp-textarea` now report the inner control's own validity, so `<mfp-input type="email" value="abc">` is invalid (`typeMismatch`) and blocks submit, just like a native input. An explicit `error` still takes priority. When a submit is blocked or `reportValidity()` fails, all four components now move focus to the inner control (the trigger for the date picker), so the browser can show its validation message there. Before, only `error` and `required` counted, and the browser had nothing to focus or point at.
- a35ed1d: Fix dark-mode surfaces and replace hardcoded colors with semantic tokens.
    - New tokens `--color-background-inverse` (dark gray; light gray under the `dark` theme) and `--color-background-backdrop` (`rgba(0, 0, 0, 0.5)`).
    - Tooltip, the default toast and the `dark` footer use `--color-background-inverse`. Under the `dark` theme they now turn light, so they no longer disappear into the page (1:1 before) and the dark footer's text is 7.2:1 instead of 2.4:1. The dark footer therefore renders light in dark mode.
    - The `dark` theme's `--color-text-brand` is now a light tint of the loaded brand color instead of always blue, so warm themes keep warm brand text in dark mode.
    - The switch's unchecked track uses `--color-border-strong`, like checkbox and radio borders. The white thumb on the track goes from 1.5:1 to 2.5:1 in light mode and 4.8:1 in dark mode.
    - Focus and invalid rings on input, textarea, select and date-picker follow `--focus-ring-color` and `--color-status-error-solid` instead of fixed blue and red, so they match the theme. The modal backdrop uses `--color-background-backdrop`.

    The components still work with tokens 0.9.x: where `--color-background-inverse` is missing, tooltip, toast and the dark footer use `--color-text-default` for their surface, which flips with the 0.9 `dark` theme too.

- d8e24e5: Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.

## 1.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 1.0.1

### Patch Changes

- 011de0a: The calendar grid now groups its days into `role="row"` weeks, as `role="grid"` requires, with the same layout. Days from the previous and next month drop their extra opacity so they meet 4.5:1 contrast.
- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 1.0.0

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

## 0.2.0

### Minor Changes

- ef85efa: New **`@mfp-design-system/date-picker`** package — a custom date picker built from scratch (no third-party libraries). Trigger button + calendar popover, locale-aware month / weekday / display formatting via `Intl`, full keyboard navigation, and form-association so it submits as a `YYYY-MM-DD` string under `<form>` just like the other input components.

    ```html
    <mfp-date-picker
        name="dob"
        label="Date of birth"
        value="1990-01-15"
        min="1900-01-01"
        max="2025-12-31"
        required
    ></mfp-date-picker>
    ```

    API: `value` / `name` / `label` / `placeholder` / `hint` / `error` / `min` / `max` / `required` / `disabled` / `locale` attributes. `show()` / `hide()` / `checkValidity()` / `reportValidity()` methods. `change` event with `event.detail.value`. Shadow parts: `label`, `trigger`, `popup`, `hint`, `error`.

    Keyboard nav (when open): arrows for day, ↑/↓ for week, PageUp/Down for month, Shift+PageUp/Down for year, Home/End for week boundaries, Enter/Space to select, Escape to close.

    `@mfp-design-system/all` now re-exports it alongside the other 23 components.

    **Known caveats (v0.1):**
    - Single-date only (no range yet)
    - No time input (date only)
    - Week starts on Sunday regardless of locale (`Intl` doesn't expose week-start)
    - Popover anchors below-left of the trigger with no collision detection
    - Test suite is a smoke-only stub right now — the full draft (in git history) hangs the headless test runner; needs follow-up to debug
