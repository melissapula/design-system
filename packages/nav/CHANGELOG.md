# @mfp-design-system/nav

## 5.3.1

### Patch Changes

- 058252b: `mfp-side-nav` no longer shows a horizontal scrollbar when its items fit. Vertical nav items are now `box-sizing: border-box`, so their padding stays inside the full-width row instead of making each item 24px wider than the column.

## 5.3.0

### Minor Changes

- 9fcca91: Every built-in English string is now a property, so pages in other languages can translate it. The defaults are unchanged.
    - `<mfp-alert>` and `<mfp-toast>`: `dismiss-label` (`'Dismiss'`). `showToast()` takes `dismissLabel`.
    - `<mfp-modal>`: `close-label` (`'Close'`).
    - `<mfp-nav-bar>`: `open-menu-label` (`'Open menu'`) and `close-menu-label` (`'Close menu'`).
    - `<mfp-side-nav>`: `label` (`'Side navigation'`), `menu-label` (`'Open navigation'`) and `drawer-label` (`'Navigation'`).
    - `<mfp-date-picker>`: `calendar-label` (`'Choose date'`), `previous-month-label` and `next-month-label`.
    - `<mfp-stepper>`: `completed-label`, `current-label` and `error-label`, the status words read after each step's label (`'completed'`, `'in progress'`, `'error'`).

    The Angular wrappers accept the same inputs.

## 5.2.0

### Minor Changes

- 5079bab: `<mfp-side-nav>` now works on phones. Below `breakpoint` (default 768px, measured against the viewport; 0 disables it) it collapses to a menu button, and its header, items and footer open in a drawer over the page. Before, it kept its 240px width, which left 135px of a 375px screen for content.

    The drawer is a native modal `<dialog>`, so focus stays inside while it is open. It closes on Escape, a backdrop click, choosing an item or `close()`, then returns focus to the menu button and fires `close`. New API: `breakpoint`, `open`, `show()`, `close()`, the `close` event, and the `toggle` and `drawer` CSS parts. Apps with their own menu button can hide the built-in one with `::part(toggle)`.

### Patch Changes

- 83d0d4c: Brand-variant nav bar and side nav: items use the full `--color-brand-primary-fg` instead of white at 78% opacity (about 3.7:1 on the blue, emerald and orange bars), and the focus ring uses the same color. The ring was the brand color, the same as the bar behind it.

## 5.1.0

### Minor Changes

- bdf2531: Clean up roles and landmarks.
    - `<mfp-nav-bar>`: the items' wrapper no longer carries a second `role="navigation"` inside the `<nav>`, so screen readers list one landmark instead of two. A new `label` property names that landmark (default `"Main"`), so two bars on one page can be told apart. `MfpNavBarComponent` in `@mfp-design-system/angular` gains the matching `label` input.
    - `<mfp-alert>`: `info` and `success` now use `role="status"`, which waits for a pause in speech. `warning` and `error` keep `role="alert"`, which interrupts.
    - `<mfp-avatar>`: the initials and the placeholder icon now have `role="img"`, so their `aria-label` is allowed and read. Changing `src` after an image failed no longer schedules a second update.
    - `<mfp-divider>`: a vertical divider now has `aria-orientation="vertical"`.
    - `<mfp-spinner>`: the label is now visually hidden text inside the `role="status"` element instead of an `aria-label` on it, because a live region announces its text, not its `aria-label`.

### Patch Changes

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

## 1.1.3

### Patch Changes

- c6a5e40: **Actually** fix the invisible hamburger icon. The previous two patches (color cascade, then explicit color override + filled rects) addressed real concerns but missed the root cause:

    The conditional inside the `<svg>` was using Lit's `html` tagged template:

    ```ts
    ${this.menuOpen ? html`<rect ...>` : html`<rect ...>`}
    ```

    `html` creates elements in the HTML namespace via `document.createElement`. `<rect>` is an SVG element — it only renders inside the SVG namespace (created via `document.createElementNS('http://www.w3.org/2000/svg', 'rect')`). HTML-namespaced "rect" elements are valid DOM nodes but the browser renders them as zero-width unknown elements, which is why the button was an empty clickable square.

    Lit ships an `svg` tagged template specifically for this — it creates the elements in the SVG namespace. Swap `html` → `svg` for both branches of the conditional and import `svg` from `'lit'`.

    This affects every consumer who used the responsive collapse — the hamburger button now actually contains a visible icon.

## 1.1.2

### Patch Changes

- 9b81136: Two visual fixes to `<mfp-nav-bar>`'s collapsed mode under `variant="brand"`:

    **Hamburger icon now always visible** — added an explicit `:host([variant='brand']) .menu-toggle { color }` rule that wins on specificity, instead of relying on the `--mfp-nav-item-fg-strong` cascade which proved unreliable in some consuming apps. Also switched the hamburger glyph from stroked paths to filled `<rect>` elements — strokes can render at sub-pixel widths on certain DPRs / browser combos and fail to paint; filled shapes are unambiguous. The close-state (X) icon also became filled rects rotated ±45°, so both icon states render identically.

    **Actions slot now right-aligned on its own row** — previously the `<div slot="actions">` content (theme picker, user menu, etc.) shared a row with the last nav item, making the layout look jumbled. Now `.actions` in the collapsed dropdown:
    - Sits on its own row below the nav items
    - Is separated by a 1px hairline border (subtle gray on default, low-opacity white on brand)
    - Right-aligns its content (`justify-content: flex-end`) — where users expect secondary chrome on mobile

    No API changes.

## 1.1.1

### Patch Changes

- 9f7b5b4: Two fixes to `<mfp-nav-bar>`'s responsive dropdown:

    **Transparent dropdown panel** — `.menu` used `background: inherit`, which resolved through to the bar's container with no explicit background, computing to transparent. The collapsed dropdown panel looked see-through and let the page content show through underneath. Now uses explicit `var(--color-background-default)` (and `var(--color-brand-primary)` under `variant="brand"`).

    **Invisible hamburger icon** — the `.menu-toggle` button used `color: inherit`, which the SVG's `currentColor` couldn't always resolve through the host → button chain (especially under brand variants). Switched to `var(--mfp-nav-item-fg-strong)` — the same surface token the nav items use, set by the host's variant selectors — so the hamburger glyph always contrasts with the bar background. Also moved the SVG stroke attributes to the root `<svg>` element so they're set once per render instead of per-path.

    No API changes.

## 1.1.0

### Minor Changes

- 6f8500f: `<mfp-nav-bar>` is now **responsive**. Below the `breakpoint` attribute (default `768px`, configurable via `breakpoint="640"` etc.), the nav items and actions collapse into a hamburger-toggleable dropdown anchored to the bottom of the bar, and the items automatically flip to vertical orientation inside it.

    Close triggers: tapping the hamburger again, activating any nav item, pressing `Escape`, or clicking outside the bar.

    ```html
    <!-- Default: collapses below 768px -->
    <mfp-nav-bar>…</mfp-nav-bar>

    <!-- Collapse below 640px instead -->
    <mfp-nav-bar breakpoint="640">…</mfp-nav-bar>

    <!-- Disable responsive collapse entirely -->
    <mfp-nav-bar breakpoint="0">…</mfp-nav-bar>
    ```

    Breakpoint is measured against the **bar's own width** (via `ResizeObserver`), not the viewport — so a bar in a narrow column collapses independently. Two new shadow parts (`menu-toggle`, `menu`) expose the hamburger button and dropdown panel for custom styling. New `menu-open` attribute (reflected) gives programmatic open/close control.

    A11y: hamburger has `aria-expanded` / `aria-controls` / `aria-label` (toggles "Open menu" / "Close menu"), and `Escape` returns focus to the toggle when it closes.

    Additive — no breaking changes to the existing API.

## 1.0.0

### Patch Changes

- Updated dependencies [67b5fd0]
    - @mfp-design-system/tokens@0.5.0

## 0.1.0

### Minor Changes

- ede2b9b: Two new app-chrome packages for navigation and layout.

    **`@mfp-design-system/nav`** — three custom elements that work together:
    - `<mfp-nav-bar>` — horizontal top bar with `brand`, default, and `actions` slots. `sticky` boolean pins to viewport.
    - `<mfp-side-nav>` — vertical side panel with `header`, default, `footer` slots; header/footer auto-hide when empty; default width 240px.
    - `<mfp-nav-item>` — link (when `href` is set) or button. `active` flag becomes `aria-current="page"`. `disabled` blocks clicks. `orientation` is set automatically by the parent.

    Both `<mfp-nav-bar>` and `<mfp-side-nav>` accept a `variant`: `'default'` (subtle/light surface) or `'brand'` (fills with `--color-brand-primary`). Brand variant re-skins nested `<mfp-nav-item>`s automatically via CSS custom properties that cascade into the items' shadow DOM. Under the portfolio theme, `variant="brand"` gives you a navy bar; under warm, terracotta; etc.

    **`@mfp-design-system/footer`** — `<mfp-footer>` shell with three variants: `'default'` (subtle background), `'brand'` (themed brand color), `'dark'` (neutral-900 with light text, GitHub-style). Slot is whatever content you want — copyright, links, sitemap grid. Slotted content inherits color from the surface via `::slotted(*) { color: inherit }`.

    Tests: 8 new for nav (item rendering, active state, click prevention, orientation propagation, empty-slot auto-hide), 4 for footer (slot rendering, all three variants).
