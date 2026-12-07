# @mfp-design-system/layout

## 1.1.1

### Patch Changes

- 58ec1fb: `sideEffects` now lists the `src/` entry files as well as `dist/`. A bundler that resolves the TypeScript sources, as Storybook does, treated `import './row.js'` as removable, so `<mfp-row>`, `<mfp-col>` and `<mfp-container>` were never registered there. Builds from `dist/` were unaffected.

## 1.1.0

### Minor Changes

- 4311a45: Expose the layout attributes as properties. `<mfp-container>` (`size`), `<mfp-row>` (`gap`, `wrap`, `align`, `justify`) and `<mfp-col>` (`span`, `align`) now declare them as reflected properties, so they appear in the Custom Elements Manifest and the framework wrappers. In Angular, `MfpContainerComponent`, `MfpRowComponent` and `MfpColComponent` gain matching inputs, so `<mfp-col [span]="6">` compiles; before, it failed with NG8002. In React, the props are typed from the element class, so `<MfpCol span={6} />` is now typed. `span` is a number (`1` to `12`); the attribute form `span="6"` works as before.

### Patch Changes

- d8e24e5: Widen the `@mfp-design-system/tokens` peer range from `^0.9.0` to `^0.9.0 || ^1.0.0`. Below 1.0, a caret range allows only the same minor, so `^0.9.0` would reject the upcoming tokens 1.0.0 and installing it next to these components would fail with a peer-dependency conflict. Apps on tokens 0.9.x keep working unchanged.

## 1.0.2

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 1.0.1

### Patch Changes

- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.

## 1.0.0

### Minor Changes

- 3187544: New **`@mfp-design-system/layout`** package — Bootstrap-style layout primitives plus a spacing / flex / grid utility CSS sheet driven by the design system's spacing tokens.

    ```html
    <mfp-container size="lg">
        <mfp-row gap="md" wrap>
            <mfp-col span="6">Left half</mfp-col>
            <mfp-col span="6">Right half</mfp-col>
        </mfp-row>
    </mfp-container>
    ```

    **Components:**
    - `<mfp-container>` — centered max-width wrapper. `size` = `sm | md | lg | xl | 2xl | full`, defaults to `lg`. Max-widths come from `--breakpoint-*` tokens.
    - `<mfp-row>` — flex row with `gap` (xs–xl), `wrap`, `align`, `justify` attributes. Driven by `--space-inline-*` tokens.
    - `<mfp-col>` — column with `span` (1–12 of a conceptual 12-col grid) and per-column `align` override. Without `span`, columns share row space equally.

    **Utility sheet** (`@mfp-design-system/layout/utilities.css`):
    - Spacing: `.p-*`, `.m-*`, `.mt-/mr-/mb-/ml-*`, `.mx-/my-/px-/py-*`, `.gap-*` on an xs/sm/md/lg/xl scale, mapped to `--space-stack-*` tokens.
    - Display: `.block`, `.inline-block`, `.inline`, `.hidden`.
    - Flex: `.flex`, `.inline-flex`, `.flex-row`, `.flex-col`, `.flex-wrap`, `.flex-1`/`-auto`/`-none`, `.items-*`, `.justify-*`.
    - Grid: `.grid`, `.inline-grid`, `.grid-cols-{1,2,3,4,6,12}`.

    No responsive prefixes — narrow scope intended to sit alongside the component primitives without competing with a full utility framework.

### Patch Changes

- Updated dependencies [3187544]
    - @mfp-design-system/tokens@0.9.0
