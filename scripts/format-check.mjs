#!/usr/bin/env node
/**
 * Runs `prettier --check` on the files git tracks. Run as `pnpm format:check`.
 *
 * Why not `prettier --check .`: that walks the whole folder, so it also checks
 * local files git never sees (anything in a personal global gitignore or
 * .git/info/exclude, or untracked notes and tool output), and a pre-push run
 * fails on files that are not being pushed. CI checks a clean checkout, which
 * holds exactly the tracked files, so this checks the same set CI does.
 *
 * .prettierignore still applies: Prettier skips an ignored file even when it
 * is named on the command line. --ignore-unknown skips files Prettier has no
 * parser for (images, for example).
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PRETTIER_BIN = require.resolve('prettier/bin/prettier.cjs');

// Windows caps a command line at 32,767 characters, so pass the files in batches.
const FILES_PER_BATCH = 200;

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);

let failed = false;
for (let start = 0; start < files.length; start += FILES_PER_BATCH) {
    const batch = files.slice(start, start + FILES_PER_BATCH);
    const result = spawnSync(
        process.execPath,
        [PRETTIER_BIN, '--check', '--ignore-unknown', '--log-level', 'warn', ...batch],
        { stdio: 'inherit' },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) failed = true;
}

if (failed) {
    console.error('Code style issues found. Run `pnpm format` to fix.');
    process.exit(1);
}
console.log(`All ${files.length} tracked files use Prettier code style.`);
