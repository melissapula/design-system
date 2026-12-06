# @mfp-design-system/progress

## 0.1.1

### Patch Changes

- 82e877a: Stop publishing test files, Storybook stories and Storybook docs pages (`*.test.ts`, `*.stories.ts`, `*.mdx`) in the npm package. Shipped code and source maps are unchanged.

## 0.1.0

### Minor Changes

- 1e0e6ec: Add `<mfp-progress>`: a progress bar that wraps a native `<progress>`, or draws `<mfp-progress-segment>` children as a stacked bar inside a labelled group with a `legend` slot. `@mfp-design-system/all` now re-exports it.

### Patch Changes

- 5b25181: Every component package now ships `dist/custom-elements.json`, a Custom Elements Manifest listing its tags, attributes, properties, events, slots, CSS parts and CSS custom properties, and points at it from the `"customElements"` field in `package.json`. IDEs, Storybook and code generators can read it to learn the component API.
