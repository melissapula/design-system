# @mfp-design-system/modal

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
