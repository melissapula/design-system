#!/usr/bin/env node
/**
 * Checks that every component package ships a Custom Elements Manifest that
 * matches its source. Run as `pnpm check-manifests` after `pnpm build`.
 *
 * For each component package (every folder in packages/ except the ones in
 * NON_COMPONENT_PACKAGES) it asserts:
 *   1. package.json has `"customElements": "./dist/custom-elements.json"`;
 *   2. dist/custom-elements.json exists and parses;
 *   3. the manifest declares every tag the source registers with
 *      `@customElement('<tag>')`;
 *   4. the manifest lists every event the source dispatches with
 *      `new CustomEvent('<name>'`;
 *   5. every event name in the manifest is a lowercase event name, not an
 *      unresolved constant identifier.
 *
 * Why: Storybook, llms.txt and the React and Angular wrapper generators all
 * read these manifests. A tag or event the analyzer misses (an event
 * dispatched from an arrow-function handler, for example) would silently drop
 * out of every one of them. Fix a gap with JSDoc (such as `@fires`) on the
 * component class, not by editing the generated manifest.
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PACKAGES_DIR = join(__dirname, '..', 'packages');
const MANIFEST_PATH = './dist/custom-elements.json';
const NON_COMPONENT_PACKAGES = new Set(['all', 'angular', 'react', 'tokens']);

const TAG_PATTERN = /@customElement\(\s*['"`]([^'"`]+)['"`]/g;
const EVENT_PATTERN = /new CustomEvent\(\s*['"`]([^'"`]+)['"`]/g;
// The analyzer records `new Event(SOME_CONSTANT)` under the identifier's name,
// not the constant's value. Real event names here are lowercase kebab-case.
const EVENT_NAME_SHAPE = /^[a-z][a-z0-9-]*$/;

function isComponentSource(fileName) {
    if (!fileName.endsWith('.ts')) return false;
    if (fileName.endsWith('.d.ts')) return false;
    return !fileName.endsWith('.test.ts') && !fileName.endsWith('.stories.ts');
}

function matchAll(text, pattern) {
    return [...text.matchAll(pattern)].map((match) => match[1]);
}

async function readSourceFacts(packageDir) {
    const srcDir = join(packageDir, 'src');
    const files = (await readdir(srcDir, { recursive: true })).filter(isComponentSource);
    const tags = new Set();
    const events = new Set();
    for (const file of files) {
        const text = await readFile(join(srcDir, file), 'utf-8');
        matchAll(text, TAG_PATTERN).forEach((tag) => tags.add(tag));
        matchAll(text, EVENT_PATTERN).forEach((event) => events.add(event));
    }
    return { tags, events };
}

function readManifestFacts(manifest) {
    const tags = new Set();
    const events = new Set();
    for (const module of manifest.modules ?? []) {
        for (const declaration of module.declarations ?? []) {
            if (declaration.tagName) tags.add(declaration.tagName);
            for (const event of declaration.events ?? []) {
                if (event.name) events.add(event.name);
            }
        }
        for (const exported of module.exports ?? []) {
            if (exported.kind === 'custom-element-definition') tags.add(exported.name);
        }
    }
    return { tags, events };
}

async function checkPackage(dir) {
    const packageDir = join(PACKAGES_DIR, dir);
    const problems = [];

    const pkg = JSON.parse(await readFile(join(packageDir, 'package.json'), 'utf-8'));
    if (pkg.customElements !== MANIFEST_PATH) {
        problems.push(
            `package.json "customElements" is ${JSON.stringify(pkg.customElements)}, expected "${MANIFEST_PATH}"`,
        );
    }

    let manifest;
    try {
        manifest = JSON.parse(await readFile(join(packageDir, MANIFEST_PATH), 'utf-8'));
    } catch (err) {
        const reason = err.code === 'ENOENT' ? 'is missing' : `does not parse (${err.message})`;
        problems.push(`dist/custom-elements.json ${reason}`);
        return { name: pkg.name, problems };
    }

    const source = await readSourceFacts(packageDir);
    const declared = readManifestFacts(manifest);
    for (const tag of source.tags) {
        if (!declared.tags.has(tag)) problems.push(`tag <${tag}> is not in the manifest`);
    }
    for (const event of source.events) {
        if (!declared.events.has(event)) problems.push(`event "${event}" is not in the manifest`);
    }
    for (const event of declared.events) {
        if (!EVENT_NAME_SHAPE.test(event)) {
            problems.push(
                `manifest event "${event}" is not an event name (an unresolved constant? document it with @fires and mark the dispatch @ignore)`,
            );
        }
    }
    return { name: pkg.name, problems };
}

async function main() {
    const entries = await readdir(PACKAGES_DIR, { withFileTypes: true });
    const dirs = entries
        .filter((entry) => entry.isDirectory() && !NON_COMPONENT_PACKAGES.has(entry.name))
        .map((entry) => entry.name)
        .sort();

    const results = await Promise.all(dirs.map(checkPackage));
    const failing = results.filter((result) => result.problems.length > 0);

    if (failing.length === 0) {
        console.log(`✓ All ${results.length} component packages ship a complete manifest.`);
        return;
    }

    console.error('');
    console.error(
        `✗ ${failing.length} of ${results.length} component packages have manifest gaps:`,
    );
    for (const { name, problems } of failing) {
        console.error('');
        console.error(`  ${name}`);
        for (const problem of problems) console.error(`    - ${problem}`);
    }
    console.error('');
    console.error('Fix: run `pnpm build`, then add JSDoc (such as `@fires`) to the component');
    console.error('class for anything the analyzer missed. Do not edit the manifest by hand.');
    console.error('');
    process.exit(1);
}

main().catch((err) => {
    console.error(err);
    process.exit(2);
});
