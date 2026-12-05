#!/usr/bin/env node
/**
 * Merges every component package's Custom Elements Manifest into one file
 * Storybook reads: apps/storybook/.storybook/custom-elements.generated.json
 * (git-ignored). Runs before `storybook dev` and `storybook build`.
 *
 * A package is included when its package.json has a `customElements` field
 * (`pnpm check-manifests` keeps that field on every component package).
 *
 * Why a merged file: Storybook's `setCustomElementsManifest` takes a single
 * manifest, and each package writes its own to dist/ only after `pnpm build`.
 * Exits non-zero, naming the missing packages, if any manifest is absent, so
 * Storybook never starts with empty args tables.
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(__dirname, '..');
const PACKAGES_DIR = join(ROOT, 'packages');
const OUTPUT_PATH = join(ROOT, 'apps', 'storybook', '.storybook', 'custom-elements.generated.json');
// Matches what @custom-elements-manifest/analyzer 0.11 writes per package.
const SCHEMA_VERSION = '1.0.0';
const HIDDEN_PRIVACY = new Set(['private', 'protected']);
const INTERNAL_PREFIX = 'Internal:';

async function readJson(path) {
    return JSON.parse(await readFile(path, 'utf-8'));
}

async function readManifestPaths() {
    const entries = await readdir(PACKAGES_DIR, { withFileTypes: true });
    const paths = [];
    for (const entry of entries.filter((e) => e.isDirectory())) {
        const packageDir = join(PACKAGES_DIR, entry.name);
        const pkg = await readJson(join(packageDir, 'package.json'));
        if (!pkg.customElements) continue;
        paths.push({ name: entry.name, path: join(packageDir, pkg.customElements) });
    }
    return paths;
}

async function loadManifests(manifestPaths) {
    const manifests = [];
    const missing = [];
    for (const { name, path } of manifestPaths) {
        try {
            manifests.push(await readJson(path));
        } catch (error) {
            if (error.code !== 'ENOENT') throw error;
            missing.push(name);
        }
    }
    return { manifests, missing };
}

/**
 * Storybook lists every member and event in a declaration. Hide what isn't
 * public API: members the analyzer marks private or protected, and events
 * whose `@fires` description starts with "Internal:" (child-to-parent
 * signals such as `mfp-tab-select`). The per-package manifests keep them.
 */
function withoutNonPublicApi(declaration) {
    return {
        ...declaration,
        members: declaration.members?.filter((m) => !HIDDEN_PRIVACY.has(m.privacy)),
        events: declaration.events?.filter((e) => !e.description?.startsWith(INTERNAL_PREFIX)),
    };
}

function withoutNonPublicModuleApi(module) {
    return { ...module, declarations: module.declarations?.map(withoutNonPublicApi) };
}

const manifestPaths = await readManifestPaths();
const { manifests, missing } = await loadManifests(manifestPaths);

if (missing.length > 0) {
    console.error(
        `Custom Elements Manifest missing for: ${missing.join(', ')}.\n` +
            "Run `pnpm build` at the repository root first; it writes each package's dist/custom-elements.json.",
    );
    process.exit(1);
}

const merged = {
    schemaVersion: SCHEMA_VERSION,
    modules: manifests.flatMap((manifest) => manifest.modules ?? []).map(withoutNonPublicModuleApi),
};

await writeFile(OUTPUT_PATH, `${JSON.stringify(merged, null, 4)}\n`);
console.log(`Merged ${manifests.length} manifests into ${OUTPUT_PATH}`);
