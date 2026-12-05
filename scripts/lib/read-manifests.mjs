/**
 * Reads every component package's Custom Elements Manifest and returns the
 * public API as a normalized, sorted list. Shared by the generators that turn
 * the manifests into other artifacts (llms.txt, and the React and Angular
 * wrappers), so they all agree on what an element exposes.
 *
 * A package is included when its package.json has a `customElements` field
 * (`pnpm check-manifests` keeps that field on every component package). Run
 * `pnpm build` first: each package writes its manifest to dist/.
 *
 * Public API means: members the analyzer doesn't mark private or protected,
 * no static fields, and no events whose `@fires` description starts with
 * "Internal:" (child-to-parent signals such as `mfp-tab-select`).
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PACKAGES_DIR = join(__dirname, '..', '..', 'packages');
const HIDDEN_PRIVACY = new Set(['private', 'protected']);
const INTERNAL_PREFIX = 'Internal:';

export class MissingManifestError extends Error {
    constructor(packageDirs) {
        super(
            `Custom Elements Manifest missing for: ${packageDirs.join(', ')}.\n` +
                "Run `pnpm build` at the repository root first; it writes each package's dist/custom-elements.json.",
        );
        this.name = 'MissingManifestError';
        this.packageDirs = packageDirs;
    }
}

async function readJson(path) {
    return JSON.parse(await readFile(path, 'utf-8'));
}

async function readComponentPackages() {
    const entries = await readdir(PACKAGES_DIR, { withFileTypes: true });
    const packages = [];
    for (const entry of entries.filter((e) => e.isDirectory())) {
        const packageDir = join(PACKAGES_DIR, entry.name);
        const pkg = await readJson(join(packageDir, 'package.json'));
        if (!pkg.customElements) continue;
        packages.push({
            dir: entry.name,
            name: pkg.name,
            manifestPath: join(packageDir, pkg.customElements),
        });
    }
    return packages;
}

const byName = (a, b) => a.name.localeCompare(b.name);
const isPublic = (member) => !HIDDEN_PRIVACY.has(member.privacy) && !member.static;
const isPublicEvent = (event) => event.name && !event.description?.startsWith(INTERNAL_PREFIX);

function normalizeEntry({ name, type, default: defaultValue, description }) {
    return {
        name,
        type: type?.text ?? null,
        default: defaultValue ?? null,
        description: description ?? '',
    };
}

function normalizeElement(declaration, pkg) {
    const members = (declaration.members ?? []).filter(isPublic);
    const attributeFields = new Set((declaration.attributes ?? []).map((a) => a.fieldName));
    const fieldDescription = new Map(members.map((m) => [m.name, m.description]));
    return {
        tagName: declaration.tagName,
        className: declaration.name,
        packageName: pkg.name,
        packageDir: pkg.dir,
        description: declaration.description ?? '',
        attributes: (declaration.attributes ?? [])
            .map((attribute) => ({
                ...normalizeEntry({
                    ...attribute,
                    description: attribute.description ?? fieldDescription.get(attribute.fieldName),
                }),
                fieldName: attribute.fieldName ?? null,
            }))
            .sort(byName),
        properties: members
            .filter((m) => m.kind === 'field' && !attributeFields.has(m.name))
            .map((m) => ({ ...normalizeEntry(m), readonly: Boolean(m.readonly) }))
            .sort(byName),
        methods: members
            .filter((m) => m.kind === 'method')
            .map((m) => ({
                name: m.name,
                parameters: (m.parameters ?? []).map(normalizeEntry),
                returnType: m.return?.type?.text ?? null,
                description: m.description ?? '',
            }))
            .sort(byName),
        events: (declaration.events ?? []).filter(isPublicEvent).map(normalizeEntry).sort(byName),
        slots: (declaration.slots ?? []).map(normalizeEntry).sort(byName),
        cssParts: (declaration.cssParts ?? []).map(normalizeEntry).sort(byName),
        cssProperties: (declaration.cssProperties ?? []).map(normalizeEntry).sort(byName),
    };
}

function normalizeFunction(declaration, pkg) {
    return {
        name: declaration.name,
        packageName: pkg.name,
        packageDir: pkg.dir,
        parameters: (declaration.parameters ?? []).map(normalizeEntry),
        returnType: declaration.return?.type?.text ?? null,
        description: declaration.description ?? '',
    };
}

/**
 * @returns {Promise<{ elements: object[], functions: object[] }>} elements
 *   sorted by tag name, functions by name. Throws MissingManifestError, naming
 *   every package without a built manifest.
 */
export async function readManifests() {
    const packages = await readComponentPackages();
    const elements = [];
    const functions = [];
    const missing = [];

    for (const pkg of packages) {
        let manifest;
        try {
            manifest = await readJson(pkg.manifestPath);
        } catch (error) {
            if (error.code !== 'ENOENT') throw error;
            missing.push(pkg.dir);
            continue;
        }
        for (const module of manifest.modules ?? []) {
            for (const declaration of module.declarations ?? []) {
                if (declaration.customElement && declaration.tagName) {
                    elements.push(normalizeElement(declaration, pkg));
                } else if (declaration.kind === 'function') {
                    functions.push(normalizeFunction(declaration, pkg));
                }
            }
        }
    }

    if (missing.length > 0) throw new MissingManifestError(missing);

    elements.sort((a, b) => a.tagName.localeCompare(b.tagName));
    functions.sort(byName);
    return { elements, functions };
}
