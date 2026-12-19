import StyleDictionary from 'style-dictionary';
import { watch } from 'node:fs';
import { mkdir, readdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const watchMode = process.argv.includes('--watch');

const config = {
    source: ['src/**/*.json'],
    usesDtcg: true,
    platforms: {
        css: {
            transformGroup: 'css',
            buildPath: 'build/css/',
            files: [
                {
                    destination: 'tokens.css',
                    format: 'css/variables',
                    options: { outputReferences: true },
                },
            ],
        },
        js: {
            transformGroup: 'js',
            buildPath: 'build/js/',
            files: [
                {
                    destination: 'tokens.js',
                    format: 'javascript/esm',
                },
            ],
        },
        ts: {
            transformGroup: 'js',
            buildPath: 'build/ts/',
            files: [
                {
                    destination: 'tokens.d.ts',
                    format: 'typescript/module-declarations',
                },
            ],
        },
        json: {
            transformGroup: 'js',
            buildPath: 'build/json/',
            files: [
                {
                    destination: 'tokens.json',
                    format: 'json/nested',
                },
            ],
        },
    },
};

async function copyThemes() {
    const srcDir = 'src/themes';
    const destDir = 'build/themes';
    let entries;
    try {
        entries = await readdir(srcDir);
    } catch {
        // No themes directory — that's fine
        return;
    }
    await mkdir(destDir, { recursive: true });
    const cssFiles = entries.filter((f) => f.endsWith('.css'));
    for (const file of cssFiles) {
        await copyFile(join(srcDir, file), join(destDir, file));
    }
    if (cssFiles.length > 0) {
        console.log(`✔ ${cssFiles.length} theme${cssFiles.length === 1 ? '' : 's'} copied`);
    }
    if (cssFiles.includes(DARK_THEME_FILE)) await writeDarkAuto(srcDir, destDir);
    await writeScopedThemes(
        srcDir,
        cssFiles.filter((file) => file !== DARK_THEME_FILE),
    );
}

const SCOPED_DIR = 'build/themes/scoped';
const ROOT_BLOCK = /^:root \{/gm;

/**
 * Writes build/themes/scoped/<name>.css for every color theme: the same
 * file with `:root {` replaced by `:root[data-theme="<name>"] {`, so an app
 * can load several themes and switch by setting data-theme on <html>.
 * dark is left out: it stacks on a color theme rather than replacing one.
 */
async function writeScopedThemes(srcDir, files) {
    await mkdir(SCOPED_DIR, { recursive: true });
    for (const file of files) {
        const name = file.replace(/\.css$/, '');
        const css = await readFile(join(srcDir, file), 'utf-8');
        const blocks = css.match(ROOT_BLOCK)?.length ?? 0;
        if (blocks !== 1) {
            throw new Error(
                `${file} must have exactly one ":root {" block to build a scoped theme; found ${blocks}`,
            );
        }
        const scoped = css.replace(ROOT_BLOCK, `:root[data-theme="${name}"] {`);
        await writeFile(join(SCOPED_DIR, file), scoped);
    }
    console.log(`✔ ${files.length} scoped theme${files.length === 1 ? '' : 's'} generated`);
}

const DARK_THEME_FILE = 'dark.css';
const DARK_AUTO_FILE = 'dark-auto.css';
const DARK_AUTO_HEADER = `/*
 * Dark theme, applied only when the operating system asks for dark mode.
 * Generated from dark.css by scripts/build.mjs; edit dark.css instead.
 *
 * Load it after a brand theme, in place of themes/dark:
 *
 *   import '@mfp-design-system/tokens/css';
 *   import '@mfp-design-system/tokens/themes/terracotta';
 *   import '@mfp-design-system/tokens/themes/dark-auto';
 */
`;

/**
 * Writes dark-auto.css: dark.css without its leading comment, wrapped in a
 * prefers-color-scheme media query. Generated so the two can't drift apart.
 */
async function writeDarkAuto(srcDir, destDir) {
    const dark = await readFile(join(srcDir, DARK_THEME_FILE), 'utf-8');
    const body = dark.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '').trimEnd();
    if (!body.startsWith(':root')) {
        throw new Error(`${DARK_THEME_FILE} must be a :root block after its header comment`);
    }
    const indented = body
        .split('\n')
        .map((line) => (line ? `    ${line}` : line))
        .join('\n');
    const css = `${DARK_AUTO_HEADER}@media (prefers-color-scheme: dark) {\n${indented}\n}\n`;
    await writeFile(join(destDir, DARK_AUTO_FILE), css);
    console.log(`✔ ${DARK_AUTO_FILE} generated`);
}

async function build() {
    const sd = new StyleDictionary(config);
    await sd.cleanAllPlatforms();
    await sd.buildAllPlatforms();
    await copyThemes();
    console.log('✔ tokens built');
}

await build();

if (watchMode) {
    console.log('watching src/ for changes');
    let timer;
    watch('src', { recursive: true }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            build().catch((err) => console.error(err));
        }, 50);
    });
}
