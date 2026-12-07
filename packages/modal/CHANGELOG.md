# @mfp-design-system/modal

## 7.2.0

### Minor Changes

- 9fcca91: Every built-in English string is now a property, so pages in other languages can translate it. The defaults are unchanged.
    - `<mfp-alert>` and `<mfp-toast>`: `dismiss-label` (`'Dismiss'`). `showToast()` takes `dismissLabel`.
    - `<mfp-modal>`: `close-label` (`'Close'`).
    - `<mfp-nav-bar>`: `open-menu-label` (`'Open menu'`) and `close-menu-label` (`'Close menu'`).
    - `<mfp-side-nav>`: `label` (`'Side navigation'`), `menu-label` (`'Open navigation'`) and `drawer-label` (`'Navigation'`).
    - `<mfp-date-picker>`: `calendar-label` (`'Choose date'`), `previous-month-label` and `next-month-label`.
    - `<mfp-stepper>`: `completed-label`, `current-label` and `error-label`, the status words read after each step's label (`'completed'`, `'in progress'`, `'error'`).

    The Angular wrappers accept the same inputs.

## 7.1.1

### Patch Changes

- 16e436f: `dismissible="false"` in HTML now turns dismissal off. `dismissible` was a Boolean attribute defaulting to true, and a Boolean attribute can only turn a property on, so there was no way to disable it from markup. The attribute now reads `"false"` as false and anything else, or no attribute, as true. Setting the property from JavaScript or a framework binding works as before.

## 7.1.0

### Minor Changes

- f4489f0: Add a `label` property for the dialog's accessible name, and stop accidental closes.
    - `label` sets `aria-label` on the native `<dialog>`, so screen readers can announce a title when it opens. Without it, the dialog points `aria-labelledby` at the header wrapper. The Angular `mfp-modal` wrapper gets a matching `label` input.
    - A backdrop click closes the dialog only when the press both starts and ends on the backdrop. Before, a drag that started inside the dialog (selecting text, say) and ended outside closed it in Chromium and WebKit.
    - `dismissible` set to false now also keeps the dialog open on Escape, including repeated presses, and no `cancel` event fires. Before, it only blocked backdrop clicks.

### Patch Changes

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

- Updated dependencies [3187544]
    - @mfp-design-system/tokens@0.9.0

## 6.0.3

### Patch Changes

- 87505eb: Three more composition stories that show how multiple design system components fit together:
    - **`FormField / WithMfpComponents`** — form-field's primary purpose is wrapping native controls, but you can wrap `mfp-input` / `mfp-select` / `mfp-checkbox` too. Shows the pattern with a callout about double-labeling. (Adds input/select/checkbox as devDeps on form-field.)
    - **`Stepper / WithFormFlow`** — a 3-step signup wizard (Personal → Account → Review) with real working state, `mfp-input` / `mfp-select` fields per step, Back / Continue / Finish buttons, and a clickable stepper that jumps to any step. Implemented as a tiny stateful Lit element registered inside the story file so transitions actually work in Storybook. (Adds button/input/select as devDeps on stepper.)
    - **`Modal / WithFormSubmit`** — feedback dialog with `mfp-input` + `mfp-textarea`, a `Cancel` ghost button, and a `Send` primary button that triggers form submission via the standard `<form>.requestSubmit()` API. Demonstrates that form-association works across the dialog boundary. (Adds input/textarea as devDeps on modal.)

    No production / API changes.

## 6.0.2

### Patch Changes

- 056cc43: Stories now dogfood `<mfp-button>` instead of raw `<button>` elements. When a story needs a trigger button (open a modal, fire a toast) or a button being wrapped/featured (tooltip anchor, card footer action), it uses the design system's own button component.

    This makes Storybook a more faithful preview of real usage and showcases compositional patterns between components. No production code or API surface changed — strictly story files plus the necessary devDep declaration of `@mfp-design-system/button`.

    Specific changes:
    - **modal stories** — Open-modal trigger, Cancel/Delete confirm actions, "I agree" footer button → `<mfp-button>` with semantic variants (`primary`, `danger`, `ghost`).
    - **toast stories** — Variant trigger buttons → `<mfp-button>` with `secondary` (or `danger` for error toast). Sticky-toast trigger → `<mfp-button variant="ghost">`.
    - **tooltip stories** — All 7 anchor buttons across Default/ShortLabel/CustomWidth/Placements → `<mfp-button variant="secondary">`.
    - **card stories** — Footer Cancel/Save/Delete actions → `<mfp-button>` with `ghost` + `primary`/`danger`.

    Skipped: form-field stories deliberately wrap native controls (it's the documented design purpose); swapping to mfp-\* there would defeat the demo. Other components (badge, alert, accordion, etc.) have no trigger-button patterns in their stories.

## 6.0.1

### Patch Changes

- 36c75b7: **Batch 2: Overlays — migrated to semantic tokens.** (modal, tooltip, toast)

    Internal CSS only. No API or default-theme visual changes.

    Key swaps unique to overlays (in addition to the universal focus-ring / opacity / spacing swaps from batch 1):
    - `border-radius: var(--size-radius-lg)` (modal) → `var(--radius-surface)` (proper "surface" semantic for a sheet-like overlay)
    - `border-radius: var(--size-radius-md)` (toast) → `var(--radius-control)` (matches buttons it sits alongside)
    - `box-shadow: var(--shadow-xl)` (modal) → `var(--elevation-popover)`
    - `box-shadow: var(--shadow-md)` (tooltip) → `var(--elevation-overlay)`
    - `box-shadow: var(--shadow-lg)` (toast) → `var(--elevation-float)`
    - `font-size: var(--font-size-lg)` (modal header) → `var(--text-heading-xs)` (h6-equivalent)
    - `font-size: var(--font-size-xs)` (tooltip bubble) → `var(--text-caption)`
    - `font-size: var(--font-size-sm)` (toast body) → `var(--text-body-sm)`
    - `opacity: 0.7` (toast dismiss) → `var(--opacity-muted)` (standardized — matches alert dismiss in batch 3)

    Tooltip placement offsets (`calc(100% + 8px)`) now use `var(--space-inline-sm)` so they scale with theme spacing.

## 6.0.0

### Patch Changes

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

## 2.0.1

### Patch Changes

- 9ccdf28: Fix: `<mfp-modal>` rendered visible in normal flow at mount instead of staying hidden until `show()` was called.

    The dialog's `display: flex` was on the bare `dialog` selector, which beat the user-agent rule `dialog:not([open]) { display: none }` (author styles always win over UA). The result: an empty modal showing in your page layout on every mount, regardless of the `open` prop.

    Fix: all layout rules (display, sizing, padding, the fade-in animation) are now scoped to `dialog[open]`, so the UA's hidden-when-closed rule applies as designed. No API change; existing usage just behaves correctly.

    Caught while wiring lessonforge — exactly the kind of bug you only find by dogfooding your own design system.

    Regression test added: `getComputedStyle(dialog).display === 'none'` when closed.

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

- e157249: Initial release of `@mfp-design-system/modal` — `<mfp-modal>` dialog component, built on the native `<dialog>` element.

    Using `<dialog>` means focus trap, scroll lock, top-layer rendering, and Escape-to-close come from the browser. We add styling, backdrop click-to-close, header/footer slots, animations, and a Lit-friendly `open` property.
    - `open` (reflected boolean) for controlled state; `show()` and `close()` methods for imperative use
    - `size`: `sm` (360px), `md` (480px, default), `lg` (720px)
    - `dismissible` (default true): backdrop click closes the modal
    - `no-close-button`: hides the built-in × button in the header
    - Slots: `header`, default body, `footer` (each auto-hides when empty)
    - Events: `close` (any reason), `cancel` (Escape — preventable via `preventDefault`)
    - A11y: native `aria-modal="true"`, focus trap, scroll lock, `aria-label="Close"` on the × button, respects `prefers-reduced-motion`
    - Shadow parts: `dialog`, `header`, `body`, `footer`
    - 6-test suite covering open/close lifecycle, events, and conditional close button
