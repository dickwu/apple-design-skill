// Run with: node --test scripts/check-refs.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const checkRefs = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-refs.mjs');
const run = (...args) => spawnSync(process.execPath, [checkRefs, ...args], { encoding: 'utf8' });

/** Run fn with a throwaway skill folder that holds the given files. */
async function withSkill(files, fn) {
  const dir = await mkdtemp(path.join(tmpdir(), 'check-refs-'));
  try {
    for (const [rel, text] of Object.entries(files)) {
      await mkdir(path.dirname(path.join(dir, rel)), { recursive: true });
      await writeFile(path.join(dir, rel), text);
    }
    await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('checks the folder named on the command line', () =>
  withSkill({ 'SKILL.md': 'Read `references/tokens.md`.\n', 'references/tokens.md': '# Tokens\n' }, async (dir) => {
    const result = run(dir);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /Caminhos verificados: 1\n/);
  }));

test('fails on a path the folder lacks', () =>
  withSkill({ 'SKILL.md': 'Read `references/missing.md`.\n' }, async (dir) => {
    const result = run(dir);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /caminho inexistente references\/missing\.md/);
  }));

test('skips paths into scripts/ when the folder has none, as in the plugin', () =>
  withSkill({ 'SKILL.md': 'Run `scripts/contrast.mjs`.\n' }, async (dir) => {
    const result = run(dir);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /SKILL\.md: scripts\/contrast\.mjs \(scripts\/ não incluído/);
  }));

test('fails on a missing script when the folder has scripts/', () =>
  withSkill({ 'SKILL.md': 'Run `scripts/contrast.mjs`.\n', 'scripts/check-refs.mjs': '' }, async (dir) => {
    const result = run(dir);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /caminho inexistente scripts\/contrast\.mjs/);
  }));

test('refuses a folder without SKILL.md', () =>
  withSkill({ 'README.md': '# Readme\n' }, async (dir) => {
    const result = run(dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /SKILL\.md/);
  }));

test('with no folder, checks the skill folder above the script', () =>
  withSkill({ 'SKILL.md': 'Read `references/tokens.md`.\n', 'references/tokens.md': '# Tokens\n' }, async (dir) => {
    await mkdir(path.join(dir, 'scripts'));
    await copyFile(checkRefs, path.join(dir, 'scripts/check-refs.mjs'));
    const result = spawnSync(process.execPath, [path.join(dir, 'scripts/check-refs.mjs')], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /Caminhos verificados: 1\n/);
  }));

test('--help prints the usage', () => {
  const result = run('--help');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /check-refs\.mjs \[/);
});

test('refuses an unknown option', () => {
  const result = run('--chek');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /check-refs\.mjs \[/);
});

test('refuses more than one folder', () =>
  withSkill({ 'SKILL.md': '# Skill\n' }, async (dir) => {
    const result = run(dir, dir);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /check-refs\.mjs \[/);
  }));
