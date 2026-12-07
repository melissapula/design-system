# @mfp-design-system/alert

## 5.2.0

### Minor Changes

- 9fcca91: Every built-in English string is now a property, so pages in other languages can translate it. The defaults are unchanged.
    - `<mfp-alert>` and `<mfp-toast>`: `dismiss-label` (`'Dismiss'`). `showToast()` takes `dismissLabel`.
    - `<mfp-modal>`: `close-label` (`'Close'`).
    - `<mfp-nav-bar>`: `open-menu-label` (`'Open menu'`) and `close-menu-label` (`'Close menu'`).
    - `<mfp-side-nav>`: `label` (`'Side navigation'`), `menu-label` (`'Open navigation'`) and `drawer-label` (`'Navigation'`).
    - `<mfp-date-picker>`: `calendar-label` (`'Choose date'`), `previous-month-label` and `next-month-label`.
    - `<mfp-stepper>`: `completed-label`, `current-label` and `error-label`, the status words read after each step's label (`'completed'`, `'in progress'`, `'error'`).

    The Angular wrappers accept the same inputs.

## 5.1.0

### Minor Changes

- ad0f5f5: Dismissing an alert now hides it instead of removing it. The dismiss button used to call `this.remove()`, taking a node out from under React or Angular, which still thought they owned it. Now the `close` event is cancelable: if no listener calls `preventDefault()`, the alert sets its own `hidden` attribute and stays in the DOM. To control visibility yourself, call `preventDefault()` in your `close` handler and remove the alert from your state, or bind `hidden`. Code that relied on the alert leaving the DOM (for example `querySelector('mfp-alert')` returning `null` after dismissal) should check `hidden` instead.

### Patch Changes

- bdf2531: Clean up roles and landmarks.
    - `<mfp-nav-bar>`: the items' wrapper no longer carries a second `role="navigation"` inside the `<nav>`, so screen readers list one landmark instead of two. A new `label` property names that landmark (default `"Main"`), so two bars on one page can be told apart. `MfpNavBarComponent` in `@mfp-design-system/angular` gains the matching `label` input.
    - `<mfp-alert>`: `info` and `success` now use `role="status"`, which waits for a pause in speech. `warning` and `error` keep `role="alert"`, which interrupts.
    - `<mfp-avatar>`: the initials and the placeholder icon now have `role="img"`, so their `aria-label` is allowed and read. Changing `src` after an image failed no longer schedules a second update.
    - `<mfp-divider>`: a vertical divider now has `aria-orientation="vertical"`.
    - `<mfp-spinner>`: the label is now visually hidden text inside the `role="status"` element instead of an `aria-label` on it, because a live region announces its text, not its `aria-label`.

- d8e24e5: Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.

## 5.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 5.0.1

### Patch Changes

- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 5.0.0

### Patch Changes

- Updated dependencies [3187544]
    - @mfp-design-system/tokens@0.9.0

## 4.0.1

### Patch Changes

- 8260bcb: **Batch 3: Display — migrated to semantic tokens.** (badge, alert, card, avatar, divider, spinner)

    Internal CSS only. No API or default-theme visual changes.

    Notable swaps unique to this batch:
    - **`badge`** — `border-radius: var(--size-radius-full)` → `var(--radius-pill)` (semantic fit)
    - **`alert`** — `border-radius: var(--size-radius-md)` → `var(--radius-control)`, icon `width/height: 20px` → `var(--size-icon-md)`, `opacity: 0.7/1` (dismiss) → `var(--opacity-muted/full)`
    - **`card`** — `border-radius: var(--size-radius-lg)` → `var(--radius-surface)`, `box-shadow: var(--shadow-xs/md)` → `var(--elevation-subtle/overlay)`, header `font-size: var(--font-size-lg)` → `var(--text-heading-xs)`, padding tiers (compact/default/roomy) → `var(--space-component-{md,lg,xl})`
    - **`avatar`** — circle `border-radius: 50%` → `var(--radius-pill)`, square → `var(--radius-control)`, sm/md/lg sizes → `var(--size-control-{md,xl})` where they align, status indicator border → `var(--size-border-width-medium)`, font-sizes → text semantics
    - **`divider`** — `border-top: 1px solid` → `var(--size-border-width-thin) solid`, label `font-size: var(--font-size-xs)` → `var(--text-caption)`
    - **`spinner`** — size scale → `var(--size-icon-{sm,lg,xl})` (spinners are decorative icons)

    XL avatar (80px) and XL spinner (48px) kept as literals — beyond what the standard `--size-control-*` / `--size-icon-*` scales cover.

## 4.0.0

### Patch Changes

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
