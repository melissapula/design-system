# @mfp-design-system/progress

A progress bar, single or stacked. A single bar wraps a native `<progress>`. A stacked bar draws several `<mfp-progress-segment>`s side by side in one track, such as each person's share of a shared goal.

## Install

```bash
npm install @mfp-design-system/progress
```

## Usage

```html
<!-- Single -->
<mfp-progress label="Required chores" value="3" max="5" show-value></mfp-progress>

<!-- Stacked: the caller picks the colors and writes the legend -->
<mfp-progress label="Guild quest" max="1000" show-value>
    <mfp-progress-segment label="Ana" value="300" color="#2563eb"></mfp-progress-segment>
    <mfp-progress-segment label="Ben" value="150" color="#db2777"></mfp-progress-segment>
    <div slot="legend">Ana 300 · Ben 150</div>
</mfp-progress>
```

## API

### `<mfp-progress>`

| Attribute    | Type                                                     | Default   |
| ------------ | -------------------------------------------------------- | --------- |
| `value`      | `number` (single bar only)                               | `0`       |
| `max`        | `number`                                                 | `100`     |
| `label`      | `string`: the accessible name. Always set it.            | `''`      |
| `variant`    | `'brand' \| 'success' \| 'warning' \| 'error' \| 'info'` | `'brand'` |
| `size`       | `'sm' \| 'md'` (8px / 12px tall)                         | `'md'`    |
| `show-value` | `boolean`: renders `value / max` text after the bar      | `false`   |

`variant` colors the single bar. A stacked bar's colors come from its segments.

### `<mfp-progress-segment>`

| Attribute | Type                                                              | Default             |
| --------- | ----------------------------------------------------------------- | ------------------- |
| `value`   | `number`                                                          | `0`                 |
| `label`   | `string`: the segment's name in the accessible summary            | `''`                |
| `color`   | any CSS color, including a token such as `var(--color-dataviz-1)` | brand primary color |

The component stays palette-neutral: pass your own data-visualization colors.

### Slots

- default: `<mfp-progress-segment>` children. With none, the bar is a single native `<progress>`.
- `legend`: shown under a stacked bar. Use it so the values aren't carried by color alone.

### Shadow parts

- `progress`: the native `<progress>` (single bar)
- `track`: the track that holds the segments (stacked bar)
- `value`: the `show-value` text

## Values and clamping

- A single bar's `value` is clamped to `0`-`max`. `show-value` shows the clamped value, so `1200` of `1000` reads `1000 / 1000`.
- A negative segment value counts as `0`: it draws at zero width and doesn't shrink the others.
- If the segments add up to more than `max`, they are scaled down together so the bar exactly fills the track, keeping their proportions. `show-value` then shows `max / max`; the accessible summary keeps each segment's real value.
- A `max` that is missing, zero or negative falls back to `100`.

## A11y

- **Single bar:** a native `<progress>` named by `aria-label` = `label`, so screen readers announce it as a progress bar with its percentage.
- **Stacked bar:** no native element covers a stacked bar, so it renders `role="group"` with an `aria-label` that summarizes it, such as "Guild quest: Ana 300, Ben 150 of 1000". The segments themselves render no content. Put the per-segment values in the `legend` slot as visible text.
- Always set `label`. Note that axe's `aria-progressbar-name` rule only checks an explicit `role="progressbar"`, not a native `<progress>`, so an automated a11y check won't catch a missing label for you.
- Width changes animate only when `prefers-reduced-motion` is not set to `reduce`.

## Theming

Reads standard semantic tokens, with fallbacks:

- `--color-background-muted`: the track
- `--color-brand-primary`: the single bar's fill, and a segment's fill when it has no `color`
- `--color-status-{success,warning,error,info}-solid`: the variant fills
- `--color-text-muted`: the `show-value` text
- `--radius-pill`: the bar's corners
- `--motion-duration-normal` / `--motion-easing-standard`: the width transition

## Framework notes

Same as the rest of the suite: Vue/Nuxt need `isCustomElement`, Angular needs `CUSTOM_ELEMENTS_SCHEMA`, React 19+ works natively.
