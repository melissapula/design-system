/**
 * Shared Custom Elements Manifest analyzer config. Each component package runs
 * `cem analyze --config ../../custom-elements-manifest.config.mjs` from its own
 * folder, so the globs and outdir below are relative to that package.
 *
 * `packagejson: false` because the analyzer would otherwise rewrite each
 * package.json on every build (2-space indent, and "dist/..." without "./").
 * The "customElements" field is set by hand instead; `pnpm check-manifests`
 * verifies it.
 */
export default {
    globs: ['src/**/*.ts'],
    exclude: ['src/**/*.test.ts', 'src/**/*.stories.ts'],
    outdir: 'dist',
    litelement: true,
    packagejson: false,
};
