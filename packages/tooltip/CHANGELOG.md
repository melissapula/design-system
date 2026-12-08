# @mfp-design-system/tooltip

## 5.0.5

### Patch Changes

- 39381bc: Fix `max-width` being ignored: a tooltip with long text now grows to its `max-width` instead of shrink-wrapping to the width of its trigger. `max-width` and `min-width` now measure the whole bubble, padding included, so a bubble kept inside a narrow viewport no longer overflows it by its padding. Tooltips with long text get wider and shorter; short labels are unchanged.

## 5.0.4

### Patch Changes

- 904ebd5: Top and bottom tooltips stay inside the viewport. When the bubble would run past (or touch) the edge of the screen, for example on a trigger near the edge of a 375px phone screen, it slides sideways to keep 8px of space, and it is never wider than the viewport minus that space. It does not flip to the other side.

## 5.0.3

### Patch Changes

- 269d77e: Make the tooltip dismissible and hoverable (WCAG 1.4.13). While it's visible, Escape hides it wherever focus is, so a tooltip opened by hovering can be dismissed without moving focus. That Escape press is consumed, so a dialog the tooltip sits in stays open until the next Escape. The pointer can now move from the trigger onto the bubble without the bubble disappearing: it hides 150ms after the pointer leaves both.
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

- 011de0a: Screen readers now announce the tooltip text. `aria-describedby` on the trigger used to point at the bubble inside the shadow root, which an IDREF cannot reach; it now points at a visually hidden element the tooltip inserts right after the trigger and keeps in step with `content`. The visible bubble is `aria-hidden`, and `::part(bubble)` is unchanged.
- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 5.0.0

### Patch Changes

- Updated dependencies [3187544]
    - @mfp-design-system/tokens@0.9.0

## 4.0.3

### Patch Changes

- 0be1bed: Three new composition stories that show components working together — Storybook becomes a richer dogfood preview of how real apps use the design system.
    - **`Card / WithDetailModal`** — A summary card whose "View details" button opens a `<mfp-modal>` with the full breakdown. Demonstrates the "card-summary → modal-detail" pattern that's everywhere in dashboards. Adds `@mfp-design-system/modal` as a devDep on the card package.
    - **`Button / FiresToast`** — Four buttons (primary / ghost / secondary / danger) each fire a matching toast variant on click via the `showToast({ ... })` API. The danger toast has an extended 6s duration to demonstrate the option. Adds `@mfp-design-system/toast` as a devDep on the button package.
    - **`Tooltip / OnIconButton`** — A 5-icon toolbar (Bold / Italic / Underline / Strikethrough / Delete) where each `<mfp-icon-button>` is wrapped in an `<mfp-tooltip>` showing the action name + keyboard shortcut. Demonstrates the canonical a11y pattern: icon-only buttons get a tooltip with the same text as the `label` attribute, so sighted users see a hover hint and screen readers announce the `aria-label`. Adds `@mfp-design-system/icon-button` as a devDep on the tooltip package.

    No production / API changes.

## 4.0.2

### Patch Changes

- 056cc43: Stories now dogfood `<mfp-button>` instead of raw `<button>` elements. When a story needs a trigger button (open a modal, fire a toast) or a button being wrapped/featured (tooltip anchor, card footer action), it uses the design system's own button component.

    This makes Storybook a more faithful preview of real usage and showcases compositional patterns between components. No production code or API surface changed — strictly story files plus the necessary devDep declaration of `@mfp-design-system/button`.

    Specific changes:
    - **modal stories** — Open-modal trigger, Cancel/Delete confirm actions, "I agree" footer button → `<mfp-button>` with semantic variants (`primary`, `danger`, `ghost`).
    - **toast stories** — Variant trigger buttons → `<mfp-button>` with `secondary` (or `danger` for error toast). Sticky-toast trigger → `<mfp-button variant="ghost">`.
    - **tooltip stories** — All 7 anchor buttons across Default/ShortLabel/CustomWidth/Placements → `<mfp-button variant="secondary">`.
    - **card stories** — Footer Cancel/Save/Delete actions → `<mfp-button>` with `ghost` + `primary`/`danger`.

    Skipped: form-field stories deliberately wrap native controls (it's the documented design purpose); swapping to mfp-\* there would defeat the demo. Other components (badge, alert, accordion, etc.) have no trigger-button patterns in their stories.

## 4.0.1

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

- a6ea65e: `<mfp-tooltip>` now has explicit `max-width` and `min-width` attributes for sizing control.

    **New defaults**: `min-width: 80px`, `max-width: 240px`. Short labels like "Save" no longer render as tiny pills; long content still wraps at 240px. Pass `min-width="0"` to opt out.

    Both attributes accept a number (treated as px) or any CSS length string (`rem`, `em`, `%`, `ch`, etc.):

    ```html
    <mfp-tooltip content="Save" min-width="0">
        <!-- shrink to fit -->
        <mfp-tooltip content="..." max-width="400">
            <!-- wider cap -->
            <mfp-tooltip content="..." min-width="200" max-width="200">
                <!-- fixed width -->
                <mfp-tooltip content="..." max-width="20rem">
                    <!-- string units --></mfp-tooltip
                ></mfp-tooltip
            ></mfp-tooltip
        ></mfp-tooltip
    >
    ```

    Also fixes a bug where `max-width="400"` (digit-only string from HTML attribute) was being applied as the literal string `"400"` without the `px` unit, so the browser ignored it. Both attributes now correctly detect digit-only strings and append `px`.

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
