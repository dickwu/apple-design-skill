// Run with: node --test scripts/sync-plugin.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, lstat, mkdir, mkdtemp, readFile, readdir, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SKILL_DIR, diffMirror, syncMirror } from './sync-plugin.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const syncScript = path.join(here, 'sync-plugin.mjs');

/** Run fn with a throwaway repository root that holds skill files and files the copy must leave out. */
async function withRepo(fn) {
  const root = await mkdtemp(path.join(tmpdir(), 'sync-plugin-'));
  const files = {
    'SKILL.md': '# Skill\n',
    'references/tokens.md': '# Tokens\n',
    'references/hig/buttons.md': '# Buttons\n\n> Source: <https://developer.apple.com/design/human-interface-guidelines/buttons>\n> Section: Components\n\nApple text.\n',
    'references/hig/liquid-glass.md': '# Liquid Glass\n\n> Curated guide\n',
    'references/hig-lookup.md': '# HIG reference lookup\n',
    'assets/apple-style.css': ':root {}\n',
    'scripts/check-refs.mjs': '// check-refs\n',
    'scripts/contrast.mjs': '// contrast\n',
    'scripts/pull-hig.mjs': '// pull-hig\n',
    'scripts/sync-plugin.mjs': '// sync-plugin\n',
    'scripts/contrast.test.mjs': '// test\n',
    'README.md': '# Readme\n',
    'evals/cases.json': '[]\n',
  };
  try {
    for (const [rel, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(root, rel)), { recursive: true });
      await writeFile(path.join(root, rel), text);
    }
    await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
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
const up = SKILL_DIR.split('/').map(() => '..').join('/');

test('sync copies the skill files into the plugin folder and leaves the rest out', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    assert.deepEqual(await listFiles(path.join(root, SKILL_DIR)), [
      'SKILL.md',
      'assets/apple-style.css',
      'references/hig/liquid-glass.md',
      'references/tokens.md',
      'scripts/check-refs.mjs',
      'scripts/contrast.mjs',
      'scripts/pull-hig.mjs',
    ]);
    assert.equal(await readFile(path.join(root, SKILL_DIR, 'references/tokens.md'), 'utf8'), '# Tokens\n');
  }));

test("the copy leaves out Apple's generated pages and the lookup table, and the check accepts that", () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await assert.rejects(lstat(path.join(root, SKILL_DIR, 'references/hig/buttons.md')));
    await assert.rejects(lstat(path.join(root, SKILL_DIR, 'references/hig-lookup.md')));
    await writeFile(path.join(root, 'references/hig/menus.md'), '# Menus\n\n> Source: <https://example.com>\n> Section: Components\n');
    assert.deepEqual(await diffMirror(root), clean);
  }));

test('the check finds no differences right after a sync', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    assert.deepEqual(await diffMirror(root), clean);
  }));

test('the check reports a source edited after the sync, even at the same length', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await writeFile(path.join(root, 'references/tokens.md'), '# Tokenz\n');
    assert.deepEqual(await diffMirror(root), { ...clean, changed: ['references/tokens.md'] });
  }));

test('the check reports a page added to the sources', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await writeFile(path.join(root, 'references/hig/guide.md'), '# A curated guide\n');
    assert.deepEqual(await diffMirror(root), { ...clean, missing: ['references/hig/guide.md'] });
  }));

test('the check reports a page left behind in the copy', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await writeFile(path.join(root, SKILL_DIR, 'references/hig/retired.md'), '# Retired\n');
    assert.deepEqual(await diffMirror(root), { ...clean, extra: ['references/hig/retired.md'] });
  }));

test('sync removes pages that left the sources', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await unlink(path.join(root, 'references/tokens.md'));
    await syncMirror(root);
    assert.deepEqual(await diffMirror(root), clean);
  }));

test('the check flags a symlink in the copy even when it points at the same text', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await unlink(path.join(root, SKILL_DIR, 'SKILL.md'));
    await symlink(`${up}/SKILL.md`, path.join(root, SKILL_DIR, 'SKILL.md'));
    assert.deepEqual((await diffMirror(root)).links, ['SKILL.md']);
  }));

test('sync replaces the symlinked layout with real files', () =>
  withRepo(async (root) => {
    await mkdir(path.join(root, SKILL_DIR), { recursive: true });
    await symlink(`${up}/SKILL.md`, path.join(root, SKILL_DIR, 'SKILL.md'));
    await symlink(`${up}/references`, path.join(root, SKILL_DIR, 'references'));
    await syncMirror(root);
    assert.deepEqual(await diffMirror(root), clean);
    assert.ok((await lstat(path.join(root, SKILL_DIR, 'references'))).isDirectory());
    assert.ok((await lstat(path.join(root, 'references/tokens.md'))).isFile(), 'the sources survive the sync');
  }));

test('sync refuses a symlink in the sources and leaves the copy alone', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await symlink('tokens.md', path.join(root, 'references/alias.md'));
    await assert.rejects(syncMirror(root), /symlink/i);
    assert.ok((await lstat(path.join(root, SKILL_DIR, 'SKILL.md'))).isFile());
  }));

test('sync refuses when a copied path is missing from the root and leaves the copy alone', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await rm(path.join(root, 'assets'), { recursive: true });
    await assert.rejects(syncMirror(root), /missing/i);
    assert.ok((await lstat(path.join(root, SKILL_DIR, 'SKILL.md'))).isFile());
  }));

test('sync refuses to delete through a symlinked parent folder', () =>
  withRepo(async (root) => {
    const elsewhere = await mkdtemp(path.join(tmpdir(), 'sync-plugin-elsewhere-'));
    const [top, ...rest] = SKILL_DIR.split('/');
    try {
      await mkdir(path.join(elsewhere, ...rest), { recursive: true });
      await writeFile(path.join(elsewhere, ...rest, 'keep.txt'), 'keep\n');
      await symlink(elsewhere, path.join(root, top));
      await assert.rejects(syncMirror(root), /symlink/i);
      assert.equal(await readFile(path.join(elsewhere, ...rest, 'keep.txt'), 'utf8'), 'keep\n');
    } finally {
      await rm(elsewhere, { recursive: true, force: true });
    }
  }));

test('the command line exits 1 on differences or a bad argument, and 0 once synced', () =>
  withRepo(async (root) => {
    const script = path.join(root, 'scripts/sync-plugin.mjs');
    await copyFile(syncScript, script);
    const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });
    assert.equal(run('--check').status, 1, 'a missing copy is a difference');
    assert.equal(run('--chek').status, 1, 'an unknown argument is refused');
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
  }));

test('importing the module from standard input neither runs nor crashes it', () => {
  const run = spawnSync(process.execPath, ['--input-type=module', '-'], {
    input: `await import(${JSON.stringify(pathToFileURL(syncScript).href)});`,
    encoding: 'utf8',
  });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stdout, '');
});

test('the committed plugin folder matches the repository root', async () => {
  assert.deepEqual(await diffMirror(repoRoot), clean, 'run node scripts/sync-plugin.mjs');
});

test('check-refs passes inside the committed plugin folder and names the files it skips', () => {
  const run = spawnSync(process.execPath, [path.join(repoRoot, SKILL_DIR, 'scripts/check-refs.mjs')], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stdout, /AGENTS\.md/);
  assert.match(run.stdout, /evals\/README\.md/);
});
