#!/usr/bin/env node
/**
 * Writes llms.txt at the repository root: a guide coding agents read to use
 * the components correctly. Run as `pnpm generate:llms` after `pnpm build`.
 *
 * Everything per element (attributes, properties, methods, events, slots,
 * parts, CSS properties) comes from the packages' Custom Elements Manifests
 * through scripts/lib/read-manifests.mjs. The theme list comes from the
 * tokens package's exports, and the Angular wrapper names from
 * packages/angular/src/public-api.ts. Only the rules section is written here.
 *
 * CI regenerates the file and fails if it differs from the committed copy, so
 * a component change that alters its public API must commit llms.txt too.
 * Don't edit llms.txt by hand: fix the JSDoc on the component, then
 * regenerate.
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MissingManifestError, readManifests } from './lib/read-manifests.mjs';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(__dirname, '..');
const OUTPUT_PATH = join(ROOT, 'llms.txt');
const TOKENS_PACKAGE_JSON = join(ROOT, 'packages', 'tokens', 'package.json');
const ANGULAR_PUBLIC_API = join(ROOT, 'packages', 'angular', 'src', 'public-api.ts');
const ANGULAR_PACKAGE = '@mfp-design-system/angular';
const REACT_PACKAGE = '@mfp-design-system/react';
const THEME_EXPORT_PREFIX = './themes/';
// Every color theme again as :root[data-theme="<name>"], for switching at runtime.
const SCOPED_THEME_EXPORT = './themes/scoped/*';
const STACKABLE_THEME = 'dark';
// The same dark theme, applied only when the OS is in dark mode.
const STACKABLE_AUTO_THEME = 'dark-auto';
const FORM_CONTROLS_PATTERN = /MFP_FORM_CONTROLS\s*=\s*\[([^\]]*)\]/;
const WRAPPER_NAME_PATTERN = /\b(Mfp\w+)Component\b/g;
// `export type ButtonSize = 'sm' | 'md' | 'lg';` in a package's dist/*.d.ts.
const LITERAL_UNION_PATTERN = /^export type (\w+) = ((?:'[^']*'|\d+)(?: \| (?:'[^']*'|\d+))*);$/gm;
const TYPE_NAME_PATTERN = /\b[A-Z]\w*\b/g;

async function readThemes() {
    const pkg = JSON.parse(await readFile(TOKENS_PACKAGE_JSON, 'utf-8'));
    return Object.keys(pkg.exports)
        .filter((path) => path.startsWith(THEME_EXPORT_PREFIX) && path !== SCOPED_THEME_EXPORT)
        .map((path) => path.slice(THEME_EXPORT_PREFIX.length));
}

async function hasScopedThemes() {
    const pkg = JSON.parse(await readFile(TOKENS_PACKAGE_JSON, 'utf-8'));
    return SCOPED_THEME_EXPORT in pkg.exports;
}

/** Maps an element class name (MfpRadioGroup) to its Angular form-control wrapper. */
async function readAngularFormControls() {
    const source = await readFile(ANGULAR_PUBLIC_API, 'utf-8');
    const list = source.match(FORM_CONTROLS_PATTERN);
    if (!list) throw new Error(`MFP_FORM_CONTROLS not found in ${ANGULAR_PUBLIC_API}`);
    return new Map([...list[1].matchAll(WRAPPER_NAME_PATTERN)].map((m) => [m[1], m[0]]));
}

/**
 * The manifest records an attribute's type by alias name (`ButtonSize`), which
 * doesn't tell an agent the allowed values. Reads each package's literal-union
 * aliases from its built .d.ts files so they can be spelled out.
 */
async function readLiteralUnions(packageDir) {
    const distDir = join(ROOT, 'packages', packageDir, 'dist');
    const files = (await readdir(distDir)).filter((file) => file.endsWith('.d.ts'));
    const unions = new Map();
    for (const file of files) {
        const text = await readFile(join(distDir, file), 'utf-8');
        for (const [, name, union] of text.matchAll(LITERAL_UNION_PATTERN)) unions.set(name, union);
    }
    return unions;
}

function expandType(type, unions) {
    return type.replace(TYPE_NAME_PATTERN, (name) => unions.get(name) ?? name);
}

function withExpandedTypes(element, unions) {
    const expand = (entry) =>
        entry.type ? { ...entry, type: expandType(entry.type, unions) } : entry;
    return {
        ...element,
        attributes: element.attributes.map(expand),
        properties: element.properties.map(expand),
    };
}

/** The manifest keeps JSDoc line breaks; a one-line list entry can't. */
const oneLine = (text) => text.replace(/\s+/g, ' ').trim();
const code = (text) => `\`${text}\``;

function describe(entry) {
    const details = [
        entry.type && code(entry.type),
        entry.default !== null && `default ${code(entry.default)}`,
    ]
        .filter(Boolean)
        .join(', ');
    const parts = [code(entry.name), details && `(${details})`].filter(Boolean).join(' ');
    return entry.description ? `${parts}: ${oneLine(entry.description)}` : parts;
}

function describeAttribute(attribute) {
    const text = describe(attribute);
    if (!attribute.fieldName || attribute.fieldName === attribute.name) return text;
    return `${text} Property: ${code(attribute.fieldName)}.`;
}

function describeSlot(slot) {
    const name = slot.name === '' ? 'default slot (no `slot` attribute)' : code(slot.name);
    return slot.description ? `${name}: ${oneLine(slot.description)}` : name;
}

function signature({ name, parameters, returnType }) {
    const params = parameters.map((p) => (p.type ? `${p.name}: ${p.type}` : p.name)).join(', ');
    return `${name}(${params})${returnType ? `: ${returnType}` : ''}`;
}

function describeCallable(callable) {
    const text = code(signature(callable));
    return callable.description ? `${text}: ${oneLine(callable.description)}` : text;
}

function list(heading, items, format) {
    if (items.length === 0) return [];
    return [`${heading}:`, ...items.map((item) => `- ${format(item)}`), ''];
}

/** Keeps the description's first paragraph; the rest is usually a usage sample. */
function summary(description) {
    const [first] = description.split(/\n\s*\n/);
    return first ? oneLine(first) : '';
}

function elementSection(element, angularFormControls) {
    const wrapper = angularFormControls.get(element.className);
    const intro = [
        `Package: ${code(element.packageName)}. Import: ${code(`import '${element.packageName}';`)}`,
        wrapper && `Angular form control: ${code(wrapper)} from ${code(ANGULAR_PACKAGE)}.`,
        summary(element.description),
    ].filter(Boolean);

    return [
        `### ${code(`<${element.tagName}>`)}`,
        '',
        ...intro.flatMap((line) => [line, '']),
        ...list(
            'Attributes (each also settable as a property)',
            element.attributes,
            describeAttribute,
        ),
        ...list('Properties (JavaScript only)', element.properties, (p) =>
            describe(
                p.readonly ? { ...p, type: [p.type, 'read-only'].filter(Boolean).join(', ') } : p,
            ),
        ),
        ...list('Methods', element.methods, describeCallable),
        ...list('Events', element.events, describe),
        ...list('Slots', element.slots, describeSlot),
        ...list('CSS parts (style with ::part(name))', element.cssParts, describe),
        ...list('CSS custom properties', element.cssProperties, describe),
    ];
}

/** A function has its own section, so its description keeps its line breaks and usage sample. */
function functionSection(fn) {
    return [
        `### ${code(`${fn.name}()`)}`,
        '',
        `Package: ${code(fn.packageName)}. Import: ${code(`import { ${fn.name} } from '${fn.packageName}';`)}`,
        '',
        code(signature(fn)),
        '',
        ...(fn.description ? [fn.description.trim(), ''] : []),
    ];
}

function header({ elements, themes, scopedThemes, formControlTags, angularFormControls }) {
    const colorThemes = themes.filter(
        (theme) => theme !== STACKABLE_THEME && theme !== STACKABLE_AUTO_THEME,
    );
    const packages = [...new Set(elements.map((e) => e.packageName))].sort();
    return [
        '# @mfp-design-system',
        '',
        '> Lit web components (custom elements) that work in any framework, themed by CSS custom properties from `@mfp-design-system/tokens`. Every tag starts with `mfp-`.',
        '',
        "This file is generated from each package's Custom Elements Manifest by `pnpm generate:llms`. Do not edit it by hand.",
        '',
        '## Install and import',
        '',
        `Install the tokens and the packages you use: ${code('npm install @mfp-design-system/tokens @mfp-design-system/<package>')}.`,
        '',
        'In the app entry, import the token stylesheet once, then one color theme, then each component package. Importing a package registers its tags; never call `customElements.define` yourself.',
        '',
        '```ts',
        "import '@mfp-design-system/tokens/css';",
        `import '@mfp-design-system/tokens/themes/${colorThemes[0]}';`,
        "import '@mfp-design-system/button';",
        '```',
        '',
        `Color themes: ${colorThemes.map(code).join(', ')}.${themes.includes(STACKABLE_THEME) ? ` ${code(STACKABLE_THEME)} stacks on top of a color theme: import it after the color theme.` : ''}${themes.includes(STACKABLE_AUTO_THEME) ? ` ${code(STACKABLE_AUTO_THEME)} is the same, but applies only when the operating system is in dark mode; import one or the other.` : ''}`,
        '',
        ...(scopedThemes
            ? [
                  'To let users switch themes without a reload, import `@mfp-design-system/tokens/themes/scoped/<name>` for each theme offered instead of one unscoped theme, then set `data-theme="<name>"` on `<html>` (remove it for the default). Don\'t combine scoped themes with `dark` or `dark-auto`: the scoped selector outranks them.',
                  '',
              ]
            : []),
        `Component packages: ${packages.map(code).join(', ')}.`,
        '',
        '## Rules',
        '',
        'Do:',
        '',
        '- Put content into a named slot with the `slot` attribute on a direct child (`<span slot="header">`). Children without `slot` go to the default slot.',
        '- Set string, number and boolean options as attributes. Set other values (arrays, objects) as JavaScript properties.',
        '- Read the current value from the element (`el.value`, `el.checked`) or from `event.detail` as listed under each event. Never query the native control inside the shadow root.',
        '- Listen for the events listed under each element, on that element. They bubble and are composed, so a listener on an ancestor also works.',
        '- Style through `::part()` and the listed CSS custom properties, or by changing tokens. Shadow DOM blocks every other selector.',
        `- Give form controls a \`name\` inside a \`<form>\`: they are form-associated, so \`FormData\` and native validation include them. Form-associated tags: ${formControlTags.map((t) => code(`<${t}>`)).join(', ')}.`,
        `- In Angular, import the form-control wrappers from ${code(ANGULAR_PACKAGE)} (${[...angularFormControls.values()].sort().map(code).join(', ')}, or all of them as ${code('MFP_FORM_CONTROLS')}) and bind ${code('formControl')}, ${code('formControlName')} or ${code('ngModel')}. Every other tag has a wrapper named after its class plus ${code('Component')} (${code('MfpTabsComponent')}, or all of them as ${code('MFP_COMPONENTS')}): import it instead of adding ${code('CUSTOM_ELEMENTS_SCHEMA')}. Bind single-word events natively (${code('(change)')}) and kebab-case events through their camelCase output (${code('mfp-toggle')} → ${code('(mfpToggle)')}). Each element package also has its own entry point, named after the package (${code(`${ANGULAR_PACKAGE}/tabs`)} for ${code('MfpTabsComponent')}), which bundles no other element package; ${code('MFP_FORM_CONTROLS')} and ${code('MFP_COMPONENTS')} bundle every wrapper in their group.`,
        `- In React, import the components from ${code(REACT_PACKAGE)} (${code('<MfpSwitch onChange={...} />')}): they set props as element properties and map each event to an ${code('on')} + PascalCase prop (${code('change')} → ${code('onChange')}, ${code('mfp-toggle')} → ${code('onMfpToggle')}).`,
        "- In Vue, set `compilerOptions.isCustomElement: (tag) => tag.startsWith('mfp-')`.",
        '',
        "Don't:",
        '',
        "- Don't listen for events that aren't listed here. Some elements send internal events to their parent element; they aren't public API.",
        "- Don't style or script the shadow DOM's internals, and don't depend on its markup.",
        '',
    ];
}

async function main() {
    const manifests = await readManifests();
    const unionsByPackage = new Map();
    for (const dir of new Set(manifests.elements.map((e) => e.packageDir))) {
        unionsByPackage.set(dir, await readLiteralUnions(dir));
    }
    const elements = manifests.elements.map((e) =>
        withExpandedTypes(e, unionsByPackage.get(e.packageDir)),
    );
    const { functions } = manifests;
    const themes = await readThemes();
    const scopedThemes = await hasScopedThemes();
    const angularFormControls = await readAngularFormControls();
    const formControlTags = elements
        .filter((e) => e.properties.some((p) => p.name === 'form'))
        .map((e) => e.tagName);

    const lines = [
        ...header({ elements, themes, scopedThemes, formControlTags, angularFormControls }),
        '## Elements',
        '',
        ...elements.flatMap((element) => elementSection(element, angularFormControls)),
        ...(functions.length > 0
            ? ['## Functions', '', ...functions.flatMap(functionSection)]
            : []),
    ];

    await writeFile(OUTPUT_PATH, `${lines.join('\n').trimEnd()}\n`);
    console.log(
        `Wrote ${elements.length} elements and ${functions.length} functions to ${OUTPUT_PATH}`,
    );
}

main().catch((error) => {
    console.error(error instanceof MissingManifestError ? error.message : error);
    process.exit(1);
});
