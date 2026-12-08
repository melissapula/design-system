# @mfp-design-system/stepper

## 5.2.1

### Patch Changes

- c023cc4: Fixes the Lit "change-in-update" development warning. The stepper now measures an orientation change before rendering, so it renders once instead of twice.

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

### Patch Changes

- cf012f1: Controls stay visible in Windows High Contrast mode (`forced-colors: active`). The switch track and thumb, the checked radio dot, the indeterminate checkbox bar, progress bars and segments, the current stepper step and the selected date are drawn in system colors instead of disappearing. Input, select, textarea and date-picker show an outline on focus, because forced colors remove the box-shadow they used. The selected tab is the only one underlined in the highlight color, and the spinner keeps its gap.

## 5.1.0

### Minor Changes

- bdce5f3: Horizontal steppers no longer overlap their labels on narrow screens. When there is less than 96px per step, the step labels are hidden visually (screen readers still read them) and the current step's label shows below the row. The caption is exposed as the `caption` CSS part. Before, a six-step stepper at 375px drew its labels on top of each other.

### Patch Changes

- 5b04ce9: The current step shows only its pulsing dot, as documented, instead of drawing the dot on top of the step number. A focused clickable step shows one focus ring, on its circle, instead of the browser's outline around the whole step as well.

## 5.0.3

### Patch Changes

- 7c41d8c: Announce each step's status and follow `error` changes. A non-clickable step put its status in an `aria-label` on a generic `<div>`, where the attribute isn't allowed and isn't reliably announced. The status ("completed", "in progress" or "error") is now visually hidden text after the label; clickable steps keep their `aria-label`. Setting a step's `error` after it renders now updates its status; before, the stepper only re-derived statuses when `current`, `orientation` or `clickable` changed, or when steps were added.
- d8e24e5: Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.

## 5.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 5.0.1

### Patch Changes

- 011de0a: Each `<mfp-step>` has `role="listitem"`, so the stepper's `role="list"` has valid children.
- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.
- 3e384c7: Clickable steps in a horizontal stepper can be reached with Tab and activated with Enter or Space. The step row was `display: contents`, which has no box and so can't take focus; it's now a flex column with the same layout.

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

## 4.0.2

### Patch Changes

- 87505eb: Three more composition stories that show how multiple design system components fit together:
    - **`FormField / WithMfpComponents`** — form-field's primary purpose is wrapping native controls, but you can wrap `mfp-input` / `mfp-select` / `mfp-checkbox` too. Shows the pattern with a callout about double-labeling. (Adds input/select/checkbox as devDeps on form-field.)
    - **`Stepper / WithFormFlow`** — a 3-step signup wizard (Personal → Account → Review) with real working state, `mfp-input` / `mfp-select` fields per step, Back / Continue / Finish buttons, and a clickable stepper that jumps to any step. Implemented as a tiny stateful Lit element registered inside the story file so transitions actually work in Storybook. (Adds button/input/select as devDeps on stepper.)
    - **`Modal / WithFormSubmit`** — feedback dialog with `mfp-input` + `mfp-textarea`, a `Cancel` ghost button, and a `Send` primary button that triggers form submission via the standard `<form>.requestSubmit()` API. Demonstrates that form-association works across the dialog boundary. (Adds input/textarea as devDeps on modal.)

    No production / API changes.

## 4.0.1

### Patch Changes

- 69484c8: **Batch 4 (final): Navigation & structure — migrated to semantic tokens.** (nav, tabs, stepper, accordion, footer)

    Internal CSS only. No API or default-theme visual changes. This completes the four-batch component migration — every package now reads from the semantic vocabulary added in `@mfp-design-system/tokens@0.7.0–0.8.0`.

    Notable swaps unique to this batch:
    - **`nav`** — `border-radius: var(--size-radius-md)` → `var(--radius-control)` (3 sites), all `border: 1px solid` and `border-{top,right,bottom}: 1px solid` → `var(--size-border-width-thin) solid`, hamburger dropdown `box-shadow: var(--shadow-md)` → `var(--elevation-overlay)`, brand text `font-size: var(--font-size-lg)` → `var(--text-body-lg)`, all nav-item / side-nav-footer `font-size: var(--font-size-sm)` → `var(--text-button)`, all `opacity: 0.5` → `var(--opacity-disabled)`, all focus-ring outlines → focus-ring tokens
    - **`tabs`** — tab font/padding → `var(--text-button)` / `var(--space-component-{sm,lg})`, indicator `border-bottom: 2px` → `var(--size-border-width-medium)`, tab-panel padding → `var(--space-stack-md)`, focus-ring → tokens
    - **`stepper`** — step circle 32px → `var(--size-control-sm)`, connector 2px → `var(--size-border-width-medium)`, pill border-radius → `var(--radius-pill)`, label font-size → `var(--text-label)`, description font-size → `var(--text-caption)`, pulse animation `opacity: 0.5` → `var(--opacity-disabled)`, focus-ring → tokens
    - **`accordion`** — outer `border-radius: var(--size-radius-md)` → `var(--radius-control)`, all 1px borders → `var(--size-border-width-thin) solid`, summary/content font-size → `var(--text-body-md)`, summary padding/gap → `var(--space-component-*) / var(--space-inline-md)`, focus-ring → tokens, disabled opacity → token
    - **`footer`** — `border-top: 1px solid` → `var(--size-border-width-thin) solid`, `font-size: var(--font-size-sm)` → `var(--text-body-sm)`, gap/padding → `var(--space-inline-md)` / `var(--space-component-{md,lg})`

    23 of 23 components migrated. Migration complete.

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

## 0.2.0

### Minor Changes

- 175bf2e: `<mfp-stepper>` status colors now map to **meaning**, not brand: green for success, yellow for in-progress, red for error.

    | Status      | Before                | After                                                       |
    | ----------- | --------------------- | ----------------------------------------------------------- |
    | `completed` | brand-primary (blue)  | `--color-status-success-solid` (green)                      |
    | `current`   | brand-primary outline | `--color-status-warning-solid` outline + yellow pulsing dot |
    | `error`     | unchanged (red)       | unchanged                                                   |
    | `pending`   | unchanged (muted)     | unchanged                                                   |

    Connecting line between completed steps also picks up the success green. Focus rings on clickable steps still use the brand primary (focus ≠ status).

    No API change — purely visual. Themes that re-skin brand colors no longer affect the stepper's status colors, which is the intended behavior (success = green regardless of theme).

## 0.1.0

### Minor Changes

- 5a6672e: Initial release of `@mfp-design-system/stepper` — a stepper for multi-step flows (onboarding, checkout, multi-page forms, lesson progress).

    Two custom elements:
    - `<mfp-stepper>` orchestrates the list; props are `current` (active step index), `orientation` (`'horizontal' | 'vertical'`), and `clickable` (boolean).
    - `<mfp-step>` represents each step; props are `label`, `description`, and `error` (boolean override).

    Status is derived automatically from each step's index vs `current`:
    - index < current → **completed** (checkmark, brand color)
    - index === current → **current** (pulsing dot using `--motion-duration-slowest`, brand color outline)
    - index > current → **pending** (step number, muted)
    - any step with `[error]` → **error** (X mark, error color) — overrides the derived status

    Connecting lines pick up the brand color for completed steps. The last step's connector is auto-hidden via a `data-last` attribute.

    Events: `step-click` fires (only when `clickable`) with `event.detail.index`. Consumer decides whether to honor it — useful for "free navigation" flows (settings wizards), undesirable for strict onboarding.

    A11y: current step gets `aria-current="step"`; each step gets a descriptive `aria-label` including status ("Profile — in progress"); clickable steps are exposed as `role="button"` and accept Enter / Space; the pulse animation respects `prefers-reduced-motion`.

    8 tests cover status derivation, status updates on `current` change, error override, last-step marker, click events (with and without `clickable`), orientation propagation, and `aria-current`.

    Lessonforge's hand-rolled progress component (checkmark circles, pulsing dot, numbered steps) was the inspiration — and the use case ports directly: replace it with `<mfp-stepper>`.
