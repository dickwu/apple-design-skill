#!/usr/bin/env node
/**
 * sync-plugin.mjs
 *
 * Writes the plugin's copy of the skill into plugin/skills/apple-design/: SKILL.md, references/,
 * assets/, and the scripts the skill names, without Apple's text (the generated guideline pages and
 * references/hig-lookup.md), which the skill fetches with scripts/pull-hig.mjs on first use. The
 * Claude plugin directory refuses symlinks in the content a plugin loads, and Codex drops symlinks
 * when it installs a plugin, so the copy holds real files. The repository root stays the source
 * of truth.
 *
 * Usage:
 *   node scripts/sync-plugin.mjs           # rewrite plugin/skills/apple-design/ from the root
 *   node scripts/sync-plugin.mjs --check   # list differences; exit 1 if there are any
 *
 * Requires Node 18 or newer. No dependencies.
 */

import { realpathSync } from 'node:fs';
import { copyFile, lstat, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The plugin's skill folder, relative to the repository root. */
export const SKILL_DIR = 'plugin/skills/apple-design';

/** Paths copied from the root into SKILL_DIR. A directory is copied with everything in it. */
export const MIRRORED = [
  'SKILL.md',
  'references',
  'assets',
  'scripts/check-refs.mjs',
  'scripts/contrast.mjs',
  'scripts/pull-hig.mjs',
];

/**
 * Apple's text stays out of the plugin: the generated lookup table, and every page in
 * references/hig/ that opens with the generated header (a "> Source: <...>" line, then "> Section:").
 */
const APPLE_LOOKUP = 'references/hig-lookup.md';
const GENERATED_HEADER = /^> Source: <[^>\n]*>\n> Section: /m;

async function isAppleText(root, rel) {
  if (rel === APPLE_LOOKUP) return true;
  if (!rel.startsWith('references/hig/')) return false;
  const head = (await readFile(path.join(root, rel), 'utf8')).slice(0, 1000);
  return GENERATED_HEADER.test(head);
}

/** Finder metadata: never part of the skill, and the plugin directory blocks it. */
const IGNORED = new Set(['.DS_Store']);

const toPosix = (p) => p.split(path.sep).join('/');

/**
 * Regular files and symlinks under base/rel, as posix paths relative to base. Symlinks are
 * listed, never followed. A path that does not exist yields nothing.
 */
async function walk(base, rel) {
  const stats = await lstat(path.join(base, rel)).catch(() => null);
  if (!stats) return { files: [], links: [] };
  if (stats.isSymbolicLink()) return { files: [], links: [toPosix(rel)] };
  if (stats.isFile()) return { files: [toPosix(rel)], links: [] };
  if (!stats.isDirectory()) return { files: [], links: [] };
  const names = (await readdir(path.join(base, rel))).filter((name) => !IGNORED.has(name));
  const parts = await Promise.all(names.map((name) => walk(base, path.join(rel, name))));
  return { files: parts.flatMap((p) => p.files), links: parts.flatMap((p) => p.links) };
}

/** The files the copy must hold, relative to the root. Throws on a missing path or a symlink. */
async function sourceFiles(root) {
  const parts = await Promise.all(MIRRORED.map((rel) => walk(root, rel)));
  const absent = MIRRORED.filter((_, i) => parts[i].files.length + parts[i].links.length === 0);
  if (absent.length) throw new Error(`Missing from the repository root: ${absent.join(', ')}`);
  const links = parts.flatMap((p) => p.links);
  if (links.length) throw new Error(`The plugin cannot ship symlinks; replace these with files: ${links.join(', ')}`);
  const files = parts.flatMap((p) => p.files);
  const appleText = await Promise.all(files.map((rel) => isAppleText(root, rel)));
  return files.filter((_, i) => !appleText[i]).sort();
}

/** Differences between SKILL_DIR and the root, as sorted posix paths relative to SKILL_DIR. */
export async function diffMirror(root) {
  const mirror = path.join(root, SKILL_DIR);
  const [sources, copy] = await Promise.all([sourceFiles(root), walk(mirror, '.')]);
  const inCopy = new Set(copy.files);
  const inSources = new Set(sources);
  const shared = sources.filter((rel) => inCopy.has(rel));
  const same = await Promise.all(
    shared.map(async (rel) => {
      const [a, b] = await Promise.all([readFile(path.join(root, rel)), readFile(path.join(mirror, rel))]);
      return a.equals(b);
    }),
  );
  return {
    missing: sources.filter((rel) => !inCopy.has(rel)),
    changed: shared.filter((_, i) => !same[i]),
    extra: copy.files.filter((rel) => !inSources.has(rel)).sort(),
    links: [...copy.links].sort(),
  };
}

/** Throws when a folder above SKILL_DIR is a symlink, so the rewrite never deletes outside the repository. */
async function assertRealParents(root) {
  // Folders between the root and SKILL_DIR. rm would follow any of them that is a symlink.
  const parents = path.posix
    .dirname(SKILL_DIR)
    .split('/')
    .map((_, i, parts) => parts.slice(0, i + 1).join('/'));
  const stats = await Promise.all(parents.map((rel) => lstat(path.join(root, rel)).catch(() => null)));
  const linked = parents.filter((_, i) => stats[i]?.isSymbolicLink());
  if (linked.length) throw new Error(`Refusing to rewrite ${SKILL_DIR} through a symlink: ${linked.join(', ')}`);
}

/** Rewrite SKILL_DIR from the root. Returns the number of files written. */
export async function syncMirror(root) {
  const files = await sourceFiles(root);
  await assertRealParents(root);
  const mirror = path.join(root, SKILL_DIR);
  await rm(mirror, { recursive: true, force: true });
  await Promise.all(
    files.map(async (rel) => {
      const target = path.join(mirror, rel);
      await mkdir(path.dirname(target), { recursive: true });
      await copyFile(path.join(root, rel), target);
    }),
  );
  return files.length;
}

const LIMIT = 10;

function section(label, paths) {
  if (paths.length === 0) return [];
  const more = paths.length > LIMIT ? [`    … and ${paths.length - LIMIT} more`] : [];
  return [`  ${label} (${paths.length}):`, ...paths.slice(0, LIMIT).map((p) => `    ${p}`), ...more];
}

async function main(args) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const check = args.length === 1 && args[0] === '--check';
  if (args.length > 0 && !check) throw new Error('Usage: node scripts/sync-plugin.mjs [--check]');
  if (!check) {
    console.log(`Wrote ${await syncMirror(root)} files to ${SKILL_DIR}/.`);
    return 0;
  }
  const diff = await diffMirror(root);
  const lines = [
    ...section('missing from the copy', diff.missing),
    ...section('different from the root', diff.changed),
    ...section('only in the copy', diff.extra),
    ...section('symlinks, which the plugin cannot ship', diff.links),
  ];
  if (lines.length === 0) {
    console.log(`${SKILL_DIR}/ matches the repository root.`);
    return 0;
  }
  console.log([`${SKILL_DIR}/ is out of date:`, ...lines, 'Run node scripts/sync-plugin.mjs to rewrite it.'].join('\n'));
  return 1;
}

/** True when node runs this file directly, false when another module imports it. */
function isMain() {
  try {
    return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isMain()) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exitCode = code;
    },
    (err) => {
      console.error(err.message);
      process.exitCode = 1;
    },
  );
}
