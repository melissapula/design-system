#!/usr/bin/env node
/**
 * Checks WCAG 2.x contrast for the token pairs components actually render,
 * in every shipped theme, with and without the stackable `dark` theme. Run
 * as `pnpm check-contrast`; runs in CI next to the peer-dep audit.
 *
 * Why: themes override the semantic layer (brand, text, background) in
 * plain CSS, so nothing else notices when a theme pairs white text with a
 * brand color too light to read, or when `dark` flips one side of a pair
 * but not the other.
 *
 * It reads the token sources directly (no build needed): the DTCG JSON in
 * packages/tokens/src/color for the defaults, then each theme file's
 * `:root` custom properties on top, then dark.css on top of that.
 *
 * Add a pair to PAIRS when a component puts one token on top of another.
 * Text pairs need 4.5:1 (WCAG 1.4.3 AA); a surface that must be told
 * apart from what is behind it needs 3:1 (WCAG 1.4.11).
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const TOKENS_SRC = join(__dirname, '..', 'packages', 'tokens', 'src');
const COLOR_DIR = join(TOKENS_SRC, 'color');
const THEMES_DIR = join(TOKENS_SRC, 'themes');
const DARK_THEME = 'dark';

const TEXT = 4.5;
const NON_TEXT = 3;

/** [foreground, background, minimum ratio, where it is used] */
const PAIRS = [
    [
        '--color-brand-primary-fg',
        '--color-brand-primary',
        TEXT,
        'primary button, brand nav and footer text',
    ],
    [
        '--color-brand-primary-fg',
        '--color-brand-primary-hover',
        TEXT,
        'primary button text, hovered',
    ],
    [
        '--color-brand-primary-emphasis',
        '--color-brand-primary-subtle',
        TEXT,
        'brand badge, active nav item',
    ],
    ['--color-text-inverse', '--color-background-inverse', TEXT, 'tooltip, toast'],
    ['--color-text-inverse-muted', '--color-background-inverse', TEXT, 'dark footer text'],
    [
        '--color-background-inverse',
        '--color-background-default',
        NON_TEXT,
        'tooltip and toast surface against the page',
    ],
    ['--color-text-brand', '--color-background-default', TEXT, 'brand-colored text'],
];

const isVerbose = process.argv.includes('--verbose');

/** Flattens DTCG JSON into `--a-b-c` → raw `$value` (hex or `{a.b.c}`). */
function flattenTokens(node, path, out) {
    if (node && typeof node === 'object' && '$value' in node) {
        out.set(`--${path.join('-')}`, node.$value);
        return;
    }
    for (const [key, child] of Object.entries(node)) {
        if (key.startsWith('$')) continue;
        flattenTokens(child, [...path, key], out);
    }
}

/** Reads `--name: value;` declarations from a theme file's `:root` block. */
function parseThemeCss(css) {
    const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const declarations = new Map();
    for (const match of withoutComments.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        declarations.set(match[1], match[2].trim());
    }
    return declarations;
}

const COLOR_MIX = /^color-mix\(in srgb,\s*(.+?)\s+(\d+(?:\.\d+)?)%\s*,\s*(.+)\)$/;

/**
 * Mixes two hex colors the way `color-mix(in srgb, a p%, b)` does:
 * channel by channel in gamma-encoded sRGB.
 */
function mixSrgb(a, b, weightOfA) {
    const channel = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
    return `#${[1, 3, 5]
        .map((i) => Math.round(channel(a, i) * weightOfA + channel(b, i) * (1 - weightOfA)))
        .map((c) => c.toString(16).padStart(2, '0'))
        .join('')}`;
}

/**
 * Resolves a raw token value to a hex string. Follows `{a.b}` and
 * `var(--x)` references and evaluates `color-mix(in srgb, ...)`.
 */
function resolveValue(vars, raw, seen) {
    const dtcgRef = /^\{([\w.-]+)\}$/.exec(raw);
    if (dtcgRef) return resolve(vars, `--${dtcgRef[1].replace(/\./g, '-')}`, seen);
    const cssRef = /^var\((--[\w-]+)\)$/.exec(raw);
    if (cssRef) return resolve(vars, cssRef[1], seen);
    const mix = COLOR_MIX.exec(raw);
    if (mix) {
        const a = resolveValue(vars, mix[1].trim(), new Set(seen));
        const b = resolveValue(vars, mix[3].trim(), new Set(seen));
        return mixSrgb(a, b, Number(mix[2]) / 100);
    }
    if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
    throw new Error(`This check can't read the color value: ${raw}`);
}

function resolve(vars, name, seen = new Set()) {
    if (seen.has(name)) throw new Error(`Circular token reference at ${name}`);
    seen.add(name);
    const raw = vars.get(name);
    if (raw === undefined) throw new Error(`Unknown token ${name}`);
    return resolveValue(vars, raw, seen);
}

function relativeLuminance(hex) {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r, g, b] = channels.map((c) =>
        c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a, b) {
    const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

async function loadDefaults() {
    const vars = new Map();
    for (const file of (await readdir(COLOR_DIR)).filter((f) => f.endsWith('.json'))) {
        flattenTokens(JSON.parse(await readFile(join(COLOR_DIR, file), 'utf-8')), [], vars);
    }
    return vars;
}

async function main() {
    const defaults = await loadDefaults();
    const themeFiles = (await readdir(THEMES_DIR)).filter((f) => f.endsWith('.css'));
    const themes = new Map();
    for (const file of themeFiles) {
        themes.set(
            file.replace(/\.css$/, ''),
            parseThemeCss(await readFile(join(THEMES_DIR, file), 'utf-8')),
        );
    }
    const dark = themes.get(DARK_THEME);
    if (!dark) throw new Error(`Missing ${DARK_THEME}.css in ${THEMES_DIR}`);

    const brandThemes = [['(none)', new Map()], ...[...themes].filter(([n]) => n !== DARK_THEME)];
    const combos = brandThemes.flatMap(([name, decls]) => [
        [name, new Map([...defaults, ...decls])],
        [`${name} + dark`, new Map([...defaults, ...decls, ...dark])],
    ]);

    const failures = [];
    for (const [comboName, vars] of combos) {
        for (const [fg, bg, min, usage] of PAIRS) {
            const fgHex = resolve(vars, fg);
            const bgHex = resolve(vars, bg);
            const ratio = contrastRatio(fgHex, bgHex);
            const line = `${comboName.padEnd(20)} ${ratio.toFixed(2).padStart(5)}:1 (min ${min})  ${fg} ${fgHex} on ${bg} ${bgHex}  [${usage}]`;
            if (ratio < min) failures.push(line);
            if (isVerbose) console.log(`${ratio < min ? '✗' : '✓'} ${line}`);
        }
    }

    if (failures.length === 0) {
        console.log(
            `✓ ${PAIRS.length} token pairs meet WCAG contrast in ${combos.length} theme combinations`,
        );
        return;
    }
    console.error('');
    console.error(`✗ ${failures.length} token pair(s) fail WCAG contrast:`);
    console.error('');
    for (const line of failures) console.error(`  ${line}`);
    console.error('');
    console.error('Fix: adjust the theme value (packages/tokens/src/themes/*.css) or the default');
    console.error('token. A change to dark.css must also be mirrored in');
    console.error('apps/storybook/.storybook/preview.ts.');
    console.error('');
    process.exit(1);
}

main().catch((err) => {
    console.error(err);
    process.exit(2);
});
