#!/usr/bin/env node
// Stop hook: runs this repo's checks (from .claude/stop-checks.json) before
// Claude may end its turn. Exit 2 sends Claude back to fix the failure.
// - Only checks whose files changed (git status) run.
// - A check that passed against the same files (path+mtime+size) is skipped.
// - After 3 identical failures in a row it lets Claude stop and tells you.
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const repo = path.resolve(__dirname, '..', '..');
const sha = (s) => crypto.createHash('sha1').update(s).digest('hex');
const cacheFile = path.join(os.tmpdir(), `claude-stop-check-${sha(repo).slice(0, 12)}.json`);

let config;
try {
    config = JSON.parse(fs.readFileSync(path.join(repo, '.claude', 'stop-checks.json'), 'utf8'));
} catch {
    process.exit(0); // no config, nothing to enforce
}

const status = spawnSync('git', ['status', '--porcelain', '-uall'], {
    cwd: repo,
    encoding: 'utf8',
});
if (status.status !== 0) process.exit(0);
const changed = status.stdout
    .split(/\r?\n/)
    .filter(Boolean)
    .filter((l) => !l.startsWith(' D') && !l.startsWith('D '))
    .map((l) => l.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));

let cache = {};
try {
    cache = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
} catch {}
const save = () => {
    try {
        fs.writeFileSync(cacheFile, JSON.stringify(cache));
    } catch {}
};

const matches = (file, check) =>
    (check.paths || ['']).some((p) => file.startsWith(p)) &&
    (!check.ext || check.ext.some((e) => file.endsWith(e)));

for (const check of config.checks) {
    const files = changed.filter((f) => matches(f, check));
    if (files.length === 0) continue;

    const fingerprint = sha(
        check.cmd +
            files
                .map((f) => {
                    try {
                        const s = fs.statSync(path.join(repo, f));
                        return `${f}:${s.mtimeMs}:${s.size}`;
                    } catch {
                        return f;
                    }
                })
                .join('|'),
    );
    if (cache[check.name]?.passed === fingerprint) continue;

    const cwd = path.join(repo, check.cwd || '');
    const rel = files
        .map((f) => `"${path.relative(cwd, path.join(repo, f)).split(path.sep).join('/')}"`)
        .join(' ');
    const cmd = check.cmd.split('{files}').join(rel);
    const r = spawnSync(cmd, {
        cwd,
        shell: true,
        encoding: 'utf8',
        timeout: (check.timeoutSec || 240) * 1000,
        maxBuffer: 64 * 1024 * 1024,
    });
    const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
    const failed = r.error || r.status !== 0 || (check.failOnOutput && out.length > 0);

    if (!failed) {
        cache[check.name] = { passed: fingerprint };
        save();
        continue;
    }

    const tail = out.split(/\r?\n/).slice(-80).join('\n') || String(r.error || `exit ${r.status}`);
    const failSig = sha(check.name + tail);
    const prev = cache[check.name] || {};
    const repeats = prev.failSig === failSig ? (prev.repeats || 1) + 1 : 1;
    cache[check.name] = { failSig, repeats };
    save();

    if (repeats >= 3) {
        process.stdout.write(
            JSON.stringify({
                systemMessage: `Stop check "${check.name}" failed the same way 3 times in a row, so Claude was allowed to stop. Run \`${cmd}\` in ${check.cwd || 'the repo root'} to see it.`,
            }),
        );
        process.exit(0);
    }

    process.stderr.write(
        `Stop check "${check.name}" failed: \`${cmd}\` (in ${check.cwd || 'repo root'})\n\n${tail}\n\n` +
            `Fix this before finishing. If it was already failing before your change and is unrelated, say so plainly instead of working around it.\n`,
    );
    process.exit(2);
}
process.exit(0);
