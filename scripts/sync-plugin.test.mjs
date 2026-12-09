// Run with: node --test scripts/sync-plugin.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SKILL_DIR, diffMirror, syncMirror } from './sync-plugin.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** A throwaway repository root holding skill files and files the copy must leave out. */
async function makeRepo() {
  const root = await mkdtemp(path.join(tmpdir(), 'sync-plugin-'));
  const files = {
    'SKILL.md': '# Skill\n',
    'references/tokens.md': '# Tokens\n',
    'references/hig/buttons.md': '# Buttons\n',
    'assets/apple-style.css': ':root {}\n',
    'scripts/check-refs.mjs': '// check-refs\n',
    'scripts/contrast.mjs': '// contrast\n',
    'scripts/pull-hig.mjs': '// pull-hig\n',
    'scripts/sync-plugin.mjs': '// sync-plugin\n',
    'scripts/contrast.test.mjs': '// test\n',
    'README.md': '# Readme\n',
    'evals/cases.json': '[]\n',
  };
  for (const [rel, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(root, rel)), { recursive: true });
    await writeFile(path.join(root, rel), text);
  }
  return root;
}

/** Every regular file under dir, as sorted posix paths relative to dir. */
async function listFiles(dir, rel = '') {
  const entries = await readdir(path.join(dir, rel), { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => (e.isDirectory() ? listFiles(dir, path.posix.join(rel, e.name)) : [path.posix.join(rel, e.name)])),
  );
  return nested.flat().sort();
}

const clean = { missing: [], changed: [], extra: [], links: [] };

test('sync copies the skill files into the plugin folder and leaves the rest out', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  assert.deepEqual(await listFiles(path.join(root, SKILL_DIR)), [
    'SKILL.md',
    'assets/apple-style.css',
    'references/hig/buttons.md',
    'references/tokens.md',
    'scripts/check-refs.mjs',
    'scripts/contrast.mjs',
    'scripts/pull-hig.mjs',
  ]);
  assert.equal(await readFile(path.join(root, SKILL_DIR, 'references/hig/buttons.md'), 'utf8'), '# Buttons\n');
});

test('the check finds no differences right after a sync', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  assert.deepEqual(await diffMirror(root), clean);
});

test('the check reports a source edited after the sync', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  await writeFile(path.join(root, 'references/tokens.md'), '# Tokens, revised\n');
  assert.deepEqual(await diffMirror(root), { ...clean, changed: ['references/tokens.md'] });
});

test('the check reports a page added to the sources', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  await writeFile(path.join(root, 'references/hig/menus.md'), '# Menus\n');
  assert.deepEqual(await diffMirror(root), { ...clean, missing: ['references/hig/menus.md'] });
});

test('the check reports a page left behind in the copy', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  await writeFile(path.join(root, SKILL_DIR, 'references/hig/retired.md'), '# Retired\n');
  assert.deepEqual(await diffMirror(root), { ...clean, extra: ['references/hig/retired.md'] });
});

test('sync removes pages that left the sources', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  await unlink(path.join(root, 'references/hig/buttons.md'));
  await syncMirror(root);
  assert.deepEqual(await diffMirror(root), clean);
});

test('the check flags a symlink in the copy even when it points at the same text', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await syncMirror(root);
  await unlink(path.join(root, SKILL_DIR, 'SKILL.md'));
  await symlink('../../SKILL.md', path.join(root, SKILL_DIR, 'SKILL.md'));
  assert.deepEqual((await diffMirror(root)).links, ['SKILL.md']);
});

test('sync replaces the symlinked layout with real files', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await mkdir(path.join(root, SKILL_DIR), { recursive: true });
  await symlink('../../SKILL.md', path.join(root, SKILL_DIR, 'SKILL.md'));
  await symlink('../../references', path.join(root, SKILL_DIR, 'references'));
  await syncMirror(root);
  assert.deepEqual(await diffMirror(root), clean);
  assert.ok((await lstat(path.join(root, SKILL_DIR, 'references'))).isDirectory());
  assert.ok((await lstat(path.join(root, 'references/tokens.md'))).isFile(), 'the sources survive the sync');
});

test('sync refuses a symlink in the sources', async (t) => {
  const root = await makeRepo();
  t.after(() => rm(root, { recursive: true, force: true }));
  await symlink('tokens.md', path.join(root, 'references/alias.md'));
  await assert.rejects(syncMirror(root), /symlink/i);
});

test('the committed plugin folder matches the repository root', async () => {
  assert.deepEqual(await diffMirror(repoRoot), clean, 'run node scripts/sync-plugin.mjs');
});

test('check-refs passes inside the committed plugin folder', () => {
  const run = spawnSync(process.execPath, [path.join(repoRoot, SKILL_DIR, 'scripts/check-refs.mjs')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});
