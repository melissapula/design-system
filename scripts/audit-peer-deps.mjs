#!/usr/bin/env node
/**
 * Audits @mfp-design-system/tokens peer-dependency ranges across all
 * component packages and verifies they're uniform. Run as `pnpm audit-peers`
 * locally; runs in CI on every push and PR.
 *
 * Why: when a new tokens version (e.g. 0.4.0) is published, component
 * packages need their peer range widened to ^0.4.0 too. Forgetting to
 * update one package causes ERESOLVE conflicts for consumers installing
 * a mix of old + new component packages alongside the new tokens. This
 * script catches that drift before it merges.
 *
 * It also asserts that every range is satisfied by the current
 * packages/tokens version. Matching ranges can all be wrong together: if
 * tokens moves to 1.0.0 while every component still says ^0.9.0, the
 * ranges agree but no consumer can install the new tokens alongside them.
 *
 * If you need to legitimately diverge (e.g. a single component supports
 * older tokens), add it to ALLOWED_OVERRIDES below with a comment.
 */

import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PACKAGES_DIR = join(__dirname, '..', 'packages');
const PEER_DEP_KEY = '@mfp-design-system/tokens';

/**
 * Packages allowed to declare a different peer range than the rest.
 * Empty by default. Add entries as `'@mfp-design-system/foo': 'reason'`
 * when there's a deliberate exception.
 */
const ALLOWED_OVERRIDES = {};

const CARET_RANGE = /^\^(\d+)\.(\d+)\.(\d+)$/;
const PLAIN_VERSION = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * Minimal semver check for the range shapes this repo uses: one or more
 * caret ranges joined by `||` (e.g. `^0.9.0 || ^1.0.0`). The `semver`
 * package isn't a root dependency, and pulling it in for one check isn't
 * worth it. Returns `null` when the range uses any other shape, so the
 * caller can fail loudly instead of guessing.
 */
function caretRangeSatisfied(range, version) {
    const v = PLAIN_VERSION.exec(version);
    if (!v) return null;
    const [major, minor, patch] = v.slice(1).map(Number);
    const parts = range.split('||').map((part) => part.trim());
    let satisfied = false;
    for (const part of parts) {
        const r = CARET_RANGE.exec(part);
        if (!r) return null;
        const [rMajor, rMinor, rPatch] = r.slice(1).map(Number);
        const atLeast =
            major > rMajor ||
            (major === rMajor && (minor > rMinor || (minor === rMinor && patch >= rPatch)));
        // Caret locks the left-most non-zero component: ^1.2.3 is <2.0.0,
        // ^0.9.0 is <0.10.0, ^0.0.3 is <0.0.4.
        let below;
        if (rMajor > 0) below = major === rMajor;
        else if (rMinor > 0) below = major === 0 && minor === rMinor;
        else below = major === 0 && minor === 0 && patch === rPatch;
        if (atLeast && below) satisfied = true;
    }
    return satisfied;
}

async function main() {
    const entries = await readdir(PACKAGES_DIR, { withFileTypes: true });
    const dirs = entries.filter((e) => e.isDirectory()).map((e) => e.name);

    const tokensPkg = JSON.parse(
        await readFile(join(PACKAGES_DIR, 'tokens', 'package.json'), 'utf-8'),
    );
    const tokensVersion = tokensPkg.version;

    const observed = new Map(); // packageName → peerRange
    for (const dir of dirs) {
        const pkgPath = join(PACKAGES_DIR, dir, 'package.json');
        let pkg;
        try {
            pkg = JSON.parse(await readFile(pkgPath, 'utf-8'));
        } catch {
            continue;
        }
        if (pkg.name === PEER_DEP_KEY) continue; // tokens doesn't peer on itself
        const range = pkg.peerDependencies?.[PEER_DEP_KEY];
        if (!range) continue; // package doesn't depend on tokens — skip
        // Workspace-protocol ranges (`workspace:*`, `workspace:^`, `workspace:~`)
        // are rewritten by pnpm to the current published version at `pnpm publish`
        // time, so they can't drift. Skip them — they're always in sync by design.
        if (range.startsWith('workspace:')) continue;
        observed.set(pkg.name, range);
    }

    if (observed.size === 0) {
        console.log('No packages declare a peer dep on tokens — nothing to audit.');
        return;
    }

    // Find the most-common range; treat that as the reference.
    const tally = new Map();
    for (const range of observed.values()) {
        tally.set(range, (tally.get(range) ?? 0) + 1);
    }
    const reference = [...tally.entries()].sort((a, b) => b[1] - a[1])[0][0];

    const unsatisfied = [];
    for (const [name, range] of observed) {
        const isSatisfied = caretRangeSatisfied(range, tokensVersion);
        if (isSatisfied === true) continue;
        unsatisfied.push({
            name,
            range,
            reason: isSatisfied === null ? 'unsupported range shape' : '',
        });
    }

    if (unsatisfied.length > 0) {
        console.error('');
        console.error(
            `✗ ${unsatisfied.length} package(s) declare a ${PEER_DEP_KEY} peer range that the current tokens version (${tokensVersion}) does not satisfy:`,
        );
        console.error('');
        for (const { name, range, reason } of unsatisfied) {
            console.error(`  ${name.padEnd(40)}  ${range}${reason ? `    (${reason})` : ''}`);
        }
        console.error('');
        console.error(
            `Fix: widen each range so it includes ${tokensVersion}, then add a changeset.`,
        );
        console.error('This check understands only caret ranges joined by ||.');
        console.error('');
        process.exit(1);
    }

    const drift = [];
    for (const [name, range] of observed) {
        if (range === reference) continue;
        if (ALLOWED_OVERRIDES[name]) continue;
        drift.push({ name, range });
    }

    if (drift.length === 0) {
        console.log(
            `✓ All ${observed.size} component packages agree on tokens peer dep: ${reference} (satisfied by tokens ${tokensVersion})`,
        );
        return;
    }

    console.error('');
    console.error(
        `✗ Peer-dep drift detected on ${PEER_DEP_KEY}. ${observed.size - drift.length} of ${observed.size} packages use ${reference}; the rest:`,
    );
    console.error('');
    for (const { name, range } of drift) {
        console.error(`  ${name.padEnd(40)}  ${range}    (expected ${reference})`);
    }
    console.error('');
    console.error('Fix: update the peer range in each drifted package.json to match,');
    console.error(`then add a changeset describing the bump. Or, if the divergence is`);
    console.error('deliberate, add the package to ALLOWED_OVERRIDES in this script.');
    console.error('');
    process.exit(1);
}

main().catch((err) => {
    console.error(err);
    process.exit(2);
});
