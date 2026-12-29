#!/usr/bin/env node
/**
 * Checks the built @mfp-design-system/angular entry points. Run as
 * `pnpm check-angular-entry-points` after `pnpm build`.
 *
 * For every entry in packages/angular/package.json `exports` it asserts:
 *   1. the `types` and `default` files exist in dist/;
 *   2. the secondary entry point's bundle imports at most one element package,
 *      the one it is named after, so importing it can't pull in the rest;
 *   3. the root entry point's bundle declares no class of its own: it only
 *      re-exports the secondary entry points by package name.
 *
 * Why: an app bundles only the element packages it imports because each sits
 * behind its own entry point. A wrapper imported by a relative path instead of
 * a package name would be copied into a second bundle as a second class with
 * the same selector, which Angular rejects when both are used; and a stray
 * import would bring an unrelated package back into every app. Both happen
 * only in ng-packagr's output, which the unit tests (served from source) never
 * see.
 */

import { access, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ANGULAR_DIR = join(__dirname, '..', 'packages', 'angular');
const SCOPE = '@mfp-design-system/';
const ANGULAR_PACKAGE = `${SCOPE}angular`;
// Entry points that wrap no element package of their own.
const SHARED_ENTRIES = new Set(['value-accessor']);

const ELEMENT_IMPORT_PATTERN =
    /from\s+'(@mfp-design-system\/[^'/]+)'|import\s+'(@mfp-design-system\/[^'/]+)'/g;
const CLASS_PATTERN = /^\s*(?:export\s+)?class\s+(\w+)/gm;

const exists = (path) =>
    access(path).then(
        () => true,
        () => false,
    );

/** The element packages a bundle imports (not other angular entry points). */
function elementImports(code) {
    const names = [...code.matchAll(ELEMENT_IMPORT_PATTERN)].map((m) => m[1] ?? m[2]);
    return new Set(names.filter((name) => name !== ANGULAR_PACKAGE));
}

async function checkEntry(subpath, target) {
    const problems = [];
    for (const [condition, file] of Object.entries(target)) {
        if (!(await exists(join(ANGULAR_DIR, file))))
            problems.push(`${condition} file ${file} is missing`);
    }
    if (problems.length > 0) return problems;

    const code = await readFile(join(ANGULAR_DIR, target.default), 'utf-8');
    if (subpath === '.') {
        const classes = [...code.matchAll(CLASS_PATTERN)].map((m) => m[1]);
        if (classes.length > 0) {
            problems.push(`declares ${classes.join(', ')}; re-export them by package name instead`);
        }
        return problems;
    }

    const entry = subpath.slice('./'.length);
    const allowed = SHARED_ENTRIES.has(entry) ? new Set() : new Set([`${SCOPE}${entry}`]);
    const stray = [...elementImports(code)].filter((name) => !allowed.has(name));
    if (stray.length > 0) problems.push(`imports ${stray.join(', ')}`);
    return problems;
}

async function main() {
    const pkg = JSON.parse(await readFile(join(ANGULAR_DIR, 'package.json'), 'utf-8'));
    const failures = [];
    for (const [subpath, target] of Object.entries(pkg.exports)) {
        for (const problem of await checkEntry(subpath, target)) {
            failures.push(
                `${ANGULAR_PACKAGE}${subpath === '.' ? '' : subpath.slice(1)}: ${problem}`,
            );
        }
    }
    if (failures.length > 0) {
        console.error(`Angular entry point check failed:\n  ${failures.join('\n  ')}`);
        process.exit(1);
    }
    console.log(`Checked ${Object.keys(pkg.exports).length} Angular entry points`);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
