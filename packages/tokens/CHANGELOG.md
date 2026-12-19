# @mfp-design-system/tokens

## 1.5.0

### Minor Changes

- dcdf443: Add six themes in the colors of the U.S. armed services, named for their colors: `onyx-gold` (Army), `scarlet-gold` (Marine Corps), `midnight-gold` (Navy), `ultramarine` (Air Force), `graphite` (Space Force) and `crimson-blue` (Coast Guard).

    Every color theme now also ships as a scoped file, `@mfp-design-system/tokens/themes/scoped/<name>`, whose block is `:root[data-theme="<name>"]`. Load several and switch by setting `data-theme` on `<html>`, with no download when switching. The unscoped files are unchanged.

## 1.4.0

### Minor Changes

- bf1476b: Give four character themes a second color on their buttons, the way `badger` and `lion` already do. `obsidian` is now black and red (red button text, with a red-tinted black hover so the red stays readable), `raven` has bronze button text, `serpent` has silver button text, and `twin-suns` has sun-yellow button text on a slightly darker orange (`#a14a16`, was `#b0521a`).

## 1.3.0

### Minor Changes

- 3cd6997: Add fifteen character themes, named for their colors: `badger`, `raven`, `lion`, `serpent`, `swamp-sage`, `obsidian`, `fulcrum`, `bandolier`, `astro`, `sphere`, `protocol`, `amethyst`, `bounty`, `forge` and `twin-suns`. Import one the same way as any other theme, such as `@mfp-design-system/tokens/themes/badger`. Every one meets WCAG AA contrast in light and dark mode.

## 1.2.0

### Minor Changes

- d9d0617: New `themes/dark-auto` export: the dark theme wrapped in `@media (prefers-color-scheme: dark)`, so an app can follow the operating system's dark mode setting with one import instead of copying `dark.css` into its own media query. It is generated from `dark.css` at build time, so the two stay in step.

## 1.1.0

### Minor Changes

- f1e63e7: Keep brand-colored text and focus rings visible in dark mode.
    - `--color-text-brand` now follows the loaded theme in light mode (`--color-brand-primary`) instead of always being blue. No component used it before this release.
    - The `dark` theme sets `--focus-ring-color` to `--color-text-brand`, its lightened brand tint. With the navy theme the ring was 1.2:1 against the dark page; it is now 5.8:1.
    - The selected tab's text and underline use `--color-text-brand`. In light mode that is the same brand color as before; in dark mode the selected tab goes from 1.2:1 (navy) and 3.2-3.5:1 (other themes) to at least 5.8:1.
    - An outlined brand badge uses `--color-text-brand`, so it no longer disappears on a dark page.

- ce787c2: Add `--color-status-{success,warning,error,info}-solid-fg`, the text color for each solid status background, like `--color-brand-primary-fg` for the brand color.

    Under the `dark` theme the error and info solids are brighter, and white text on them measured 3.76:1 and 3.68:1. The `dark` theme now sets their `-solid-fg` to dark gray (4.7:1 and 4.8:1). Light mode is unchanged: white on error and info, dark gray on success and warning.

    Toasts and the danger variants of button and icon-button use these tokens, falling back to the old colors with tokens 1.0.0.

## 1.0.0

### Major Changes

- fcc8eaa: Darken the brand colors in the `orange`, `emerald` and `terracotta` themes so text on them meets the WCAG AA 4.5:1 minimum. Before, the label on a primary button was 2.8:1 in `orange`, 3.4:1 in `emerald` and 3.9:1 in `terracotta`.
    - `orange`: primary `#f97316` to `#c2410c` (orange-700), hover `#ea580c` to `#9a3412`, emphasis `#c2410c` to `#7c2d12`.
    - `emerald`: primary `#1d9e75` to `#177e5d`, hover `#177e5d` to `#125f46`, emphasis `#125f46` to `#0d4634`.
    - `terracotta`: primary `#c4622a` to `#a3501f`, hover `#a3501f` to `#87421a`, emphasis `#8b6914` to `#7a5c12` (the brand badge was 4.2:1).

    Apps on these themes will see a visibly darker accent on primary buttons, focus rings, selected states and brand nav bars. This release is tokens 1.0.0: from here on, renaming or removing a token name needs a major.

- a35ed1d: Fix dark-mode surfaces and replace hardcoded colors with semantic tokens.
    - New tokens `--color-background-inverse` (dark gray; light gray under the `dark` theme) and `--color-background-backdrop` (`rgba(0, 0, 0, 0.5)`).
    - Tooltip, the default toast and the `dark` footer use `--color-background-inverse`. Under the `dark` theme they now turn light, so they no longer disappear into the page (1:1 before) and the dark footer's text is 7.2:1 instead of 2.4:1. The dark footer therefore renders light in dark mode.
    - The `dark` theme's `--color-text-brand` is now a light tint of the loaded brand color instead of always blue, so warm themes keep warm brand text in dark mode.
    - The switch's unchecked track uses `--color-border-strong`, like checkbox and radio borders. The white thumb on the track goes from 1.5:1 to 2.5:1 in light mode and 4.8:1 in dark mode.
    - Focus and invalid rings on input, textarea, select and date-picker follow `--focus-ring-color` and `--color-status-error-solid` instead of fixed blue and red, so they match the theme. The modal backdrop uses `--color-background-backdrop`.

    The components still work with tokens 0.9.x: where `--color-background-inverse` is missing, tooltip, toast and the dark footer use `--color-text-default` for their surface, which flips with the 0.9 `dark` theme too.

## 0.9.0

### Minor Changes

- 3187544: New **`@mfp-design-system/tokens/themes/dark`** subpath export — a stackable dark-mode theme that flips text / background / border semantic vars, status colors, and shadow elevations to dark-appropriate values. Brand semantic vars are left alone so it composes with any of the existing brand themes:

    ```ts
    import '@mfp-design-system/tokens/css';
    import '@mfp-design-system/tokens/themes/terracotta';
    import '@mfp-design-system/tokens/themes/dark';
    ```

    Storybook also gets a new **Mode** toolbar toggle (light / dark) that's independent of the **Theme** toolbar, so any story can be inspected under either mode without leaving the canvas. Two new comparison stories under Themes — `LightVsDark` (every theme in both modes) and `StatusColorsLightVsDark` — make contrast issues easy to spot.

## 0.8.0

### Minor Changes

- 6f8aec7: Adds opacity tokens — the last pre-migration token gap. `opacity` was hardcoded 14 times across 13 components with three drifted values: `0.5` (most disabled states), `0.6` (input/select/textarea — unintentional drift), `0.7` (toast/alert dismiss buttons).

    | Token                | Value | Use                                                |
    | -------------------- | ----- | -------------------------------------------------- |
    | `--opacity-0`        | 0     | Reset / hidden but layout-preserving               |
    | `--opacity-disabled` | 0.5   | Disabled inputs, buttons, items                    |
    | `--opacity-muted`    | 0.7   | Secondary controls (dismiss buttons, muted labels) |
    | `--opacity-full`     | 1     | Reset / fully visible                              |

    The `0.5` vs `0.6` split was unintentional drift — standardizing on `--opacity-disabled` (0.5) during component migration will align all disabled states.

## 0.7.0

### Minor Changes

- 267cebf: Three foundational token families to round out the system before component migration:

    **Border widths** (primitive) — `--size-border-width-{0,thin,medium,thick}` (0/1/2/4px). Components were inlining `border: 1px solid …` 14 times across 13 files; now they can reach for the same hairline token.

    **Control heights** (primitive) — `--size-control-{xs,sm,md,lg,xl}` (24/32/40/48/56px). Buttons, inputs, selects, and icon-buttons had been hardcoding their heights independently, leading to off-by-2px misalignments in form rows. One scale to keep them aligned.

    **Icon sizes** (primitive) — `--size-icon-{xs,sm,md,lg,xl}` (12/16/20/24/32px). Same idea for the slotted/inline icons inside buttons, badges, alerts, etc.

    **Focus ring** (semantic) — `--focus-ring-{width,offset,color,style}`. Every interactive component had its own `outline: 2px solid var(--color-brand-primary); outline-offset: 2px` block (22 occurrences across 10 components). One source of truth — color automatically picks up the active theme's brand.

    ```css
    :focus-visible {
        outline: var(--focus-ring-width) var(--focus-ring-style) var(--focus-ring-color);
        outline-offset: var(--focus-ring-offset);
    }
    ```

    18 new CSS custom properties. README updated with usage tables. No breaking changes — existing primitives and semantics remain.

## 0.6.0

### Minor Changes

- 4c41382: Adds a **semantic token layer** on top of the existing primitives, so consumers can name things by intent instead of measurement.

    **Spacing** — `--space-component-{xs..xl}` (padding inside components), `--space-stack-{xs..xl}` (vertical gaps between block elements), `--space-inline-{xs..lg}` (horizontal gaps between inline/flex children), `--space-layout-{sm..xl}` (gaps between major page sections).

    **Typography (sizes only)** — `--text-caption`, `--text-body-{sm,md,lg}`, `--text-label`, `--text-button`, `--text-code`, `--text-heading-{xs..2xl}`, `--text-display`. Pair with `--font-weight-*` and `--font-line-height-*` primitives as needed.

    **Radius** — `--radius-control` (buttons, inputs), `--radius-surface` (cards, modals), `--radius-pill` (pills, avatars, badges).

    **Elevation** — `--elevation-subtle`, `--elevation-raised`, `--elevation-overlay`, `--elevation-float`, `--elevation-popover` — aliases for the underlying `--shadow-*` primitives, named by the relationship they imply.

    All semantic tokens resolve to existing primitives via `var()` references — no new values, just a vocabulary layer. Primitives still ship and remain valid to use directly when you need a specific value.

    35 new CSS custom properties. README updated with usage tables.

## 0.5.0

### Minor Changes

- 67b5fd0: Theme subpaths now follow a **color-name** convention so any app can pick any theme without the name implying a specific project:

    | Old subpath          | New subpath           |
    | -------------------- | --------------------- |
    | `./themes/warm`      | `./themes/terracotta` |
    | `./themes/earth`     | `./themes/sand`       |
    | `./themes/portfolio` | `./themes/navy`       |

    New: `./themes/emerald` — `#1d9e75` emerald-green palette derived from the Frula Homes brand color in `fsbo-platform`.

    If you imported the old subpaths in an app, update the import path. No theme content changed — same CSS variables, same values, just renamed files.

## 0.4.0

### Minor Changes

- d78d5ff: Two new tokens, both gaps surfaced while wiring lessonforge:
    - **`color.text.inverse-muted`** — muted text color for use on dark surfaces. Pairs with the existing `color.text.inverse`. Defaults to `color.neutral.300` (#d1d5db). Themes that override neutral text colors (`earth`, `warm`) can optionally override this too for warmer/cooler inverse-muted tones.
    - **`motion.duration.slowest`** = 1000ms. The existing scale topped out at `slower` (500ms), which is too short for ambient animations like pulse / breathing loops.

    Both are additive — no breaking changes, no component updates required. Apps that need them just reference the new CSS vars.

    Use cases:

    ```css
    .dark-header-subtitle {
        color: var(--color-text-inverse-muted);
    }

    @keyframes pulse {
        50% {
            opacity: 0.5;
        }
    }
    .loading-block {
        animation: pulse var(--motion-duration-slowest) ease-in-out infinite;
    }
    ```

## 0.3.0

### Minor Changes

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

## 0.2.0

### Minor Changes

- 5bafb28: Add seven new token categories and extend three existing ones, based on a cross-repo audit of the four consumer apps (portfolio, chrissys-studio, garage-sales, lessonforge).

    **New categories**
    - `color.status.{success,warning,error,info}.{bg,fg,border,solid}` — semantic status colors with light bg + dark fg + mid-tone border + solid accent. Replaces ad-hoc Tailwind classes that consumer apps were hardcoding (e.g., garage-sales `pin.active`, lessonforge `--success`/`--danger`).
    - `shadow.{xs,sm,md,lg,xl,inset,none}` — tiered elevation shadows.
    - `motion.duration.{instant,fast,normal,slow,slower}` (0/150/200/300/500ms) and `motion.easing.{linear,standard,accelerate,decelerate,spring}` — the `spring` curve matches chrissys-studio's existing `cubic-bezier(0.16, 1, 0.3, 1)`.
    - `z.{base,raised,dropdown,sticky,drawer,modal,popover,toast,tooltip,max}` — semantic z-index scale.
    - `font.letterSpacing.{tighter,tight,normal,wide,wider,widest,ultra}` — em-based tracking for headings and uppercase labels.
    - `breakpoint.{sm,md,lg,xl,2xl}` — aligned with Tailwind's defaults (640/768/1024/1280/1536) so apps using Tailwind don't need to reconcile two scales.

    **Extended categories**
    - `font.size`: added `2xs` (10px), `5xl` (48px), `6xl` (60px), `7xl` (72px).
    - `font.weight`: added `light` (300).
    - `font.family`: added `serif` (system serif stack).
    - `font.lineHeight`: added `snug` (1.1) and `relaxed` (1.7).
    - `size.spacing`: added steps `7` (28px), `9` (36px), `14` (56px), `18` (72px), `20` (80px), `24` (96px), `30` (120px).
    - `size.radius`: added `xs` (2px).

    **Not included (deferred)**
    - Per-app brand color palettes — the cross-repo audit showed the current `color.brand.*` blue ramp matches almost no real consumer. That conversation deserves its own design pass.
    - Gradient tokens, Tailwind preset export.

    All additions are non-breaking — existing token names and values are unchanged.

## 0.1.0

### Minor Changes

- 3dd5d84: Initial release of `@mfp-design-system/tokens`.

    Design tokens for color (brand 50–900, neutral 0–1000, semantic text/background/border), spacing (0–16 step scale), radius (none/sm/md/lg/full), and typography (font families, weights, sizes, line heights). Authored as W3C-format JSON and built with Style Dictionary 4 to:
    - `@mfp-design-system/tokens/css` — CSS custom properties
    - `@mfp-design-system/tokens` — ES module exports
    - `@mfp-design-system/tokens/json` — flattened JSON for tooling

    Ships TypeScript types.
