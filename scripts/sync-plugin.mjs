#!/usr/bin/env node
/**
 * sync-plugin.mjs
 *
 * Writes the plugin's copy of the skill into plugin/skills/apple-design/: SKILL.md, references/, and
 * assets/, as files the Claude plugin directory accepts from a publisher that is not a Verified
 * organization: Markdown, text, JSON, YAML, and images. Any other file, such as the stylesheet,
 * ships as Markdown that holds its code in a fenced block (assets/apple-style.css.md), and the
 * Markdown in the copy names that file. The copy leaves out the scripts, text marked repository-only
 * (see REPOSITORY_ONLY), and Apple's text (the generated guideline pages and references/hig-lookup.md),
 * which the plugin does without: a link to a page the copy leaves out becomes its text. The directory also refuses
 * symlinks, and Codex drops them when it installs a plugin, so the copy holds real files. The
 * repository root stays the source of truth.
 *
 * Usage:
 *   node scripts/sync-plugin.mjs           # rewrite plugin/skills/apple-design/ from the root
 *   node scripts/sync-plugin.mjs --check   # list differences; exit 1 if there are any
 *
 * Requires Node 18 or newer. No dependencies.
 */

import { realpathSync } from 'node:fs';
import { lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The plugin's skill folder, relative to the repository root. */
export const SKILL_DIR = 'plugin/skills/apple-design';

/** Paths copied from the root into SKILL_DIR. A directory is copied with everything in it. */
export const MIRRORED = ['SKILL.md', 'references', 'assets'];

/** The files the plugin directory accepts from a publisher that is not a Verified organization. */
const ACCEPTED = /\.(md|txt|json|ya?ml|png|jpe?g|gif|webp|ico)$/i;
const MARKDOWN = /\.md$/i;
const IMAGE = /\.(png|jpe?g|gif|webp|ico)$/i;

/**
 * Text from a "<!-- repository-only -->" line to a "<!-- /repository-only -->" line serves repository
 * installs only, such as a command that runs a script, and the copy leaves it out with the lines.
 */
const REPOSITORY_ONLY = /^<!-- repository-only -->\r?\n[\s\S]*?^<!-- \/repository-only -->\r?\n(?:\r?\n)?/gm;
/** Any comment line that names repository-only, so a marker written slightly wrong is refused, not shipped. */
const MARKER_LINE = /^[ \t]*<!--[ \t]*\/?[ \t]*repository-only[ \t]*-->[ \t]*\r?$/m;

const UTF8 = new TextDecoder('utf-8', { fatal: true });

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

/** The root files the copy is made from, relative to the root, and the names of Apple's pages it leaves out. Throws on a missing path or a symlink. */
async function sourceFiles(root) {
  const parts = await Promise.all(MIRRORED.map((rel) => walk(root, rel)));
  const absent = MIRRORED.filter((_, i) => parts[i].files.length + parts[i].links.length === 0);
  if (absent.length) throw new Error(`Missing from the repository root: ${absent.join(', ')}`);
  const links = parts.flatMap((p) => p.links);
  if (links.length) throw new Error(`The plugin cannot ship symlinks; replace these with files: ${links.join(', ')}`);
  const all = parts.flatMap((p) => p.files);
  const appleText = await Promise.all(all.map((rel) => isAppleText(root, rel)));
  return {
    files: all.filter((_, i) => !appleText[i]).sort(),
    pages: all.filter((rel, i) => appleText[i] && rel.startsWith('references/hig/')).map((rel) => path.posix.basename(rel, '.md')),
  };
}

/** The text of a file the copy ships, other than an image. Throws unless it is UTF-8 without NUL bytes, as the directory requires. */
function utf8Text(rel, bytes) {
  try {
    const text = UTF8.decode(bytes);
    if (!text.includes('\0')) return text;
  } catch {
    // Not UTF-8: refused below.
  }
  throw new Error(`The plugin can ship only UTF-8 text without NUL bytes, and ${rel} is not. Keep it out of ${MIRRORED.join(', ')}.`);
}

/** A file the plugin directory refuses, as Markdown: a heading, a note, and the code in a fence, in the code's line endings. */
function wrapAsMarkdown(rel, code) {
  const name = path.posix.basename(rel);
  const eol = code.includes('\r\n') ? '\r\n' : '\n';
  const longestRun = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(Math.max(3, longestRun + 1));
  const body = code.endsWith('\n') ? code : `${code}${eol}`;
  return [
    `# ${name}`,
    '',
    `The skill's \`${name}\`. Copy from the code block into the page you build.`,
    '',
    `${fence}${path.posix.extname(name).slice(1)}`,
    `${body}${fence}`,
    '',
  ].join(eol);
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Points Markdown at the wrapped files: assets/apple-style.css becomes assets/apple-style.css.md. A path
 * that only contains a wrapped path (src/assets/apple-style.css) or extends it (assets/apple-style.css.map)
 * stays as it is.
 */
function nameWrapped(text, wrapped) {
  return wrapped.reduce((out, rel) => {
    const wholePath = new RegExp(`(?<![\\w./-])${escapeRegExp(rel)}(?![\\w-]|\\.[\\w-])`, 'g');
    return out.replace(wholePath, () => `${rel}.md`);
  }, text);
}

/** Leaves out the text marked repository-only. Throws on a marker line without its partner. */
function stripRepositoryOnly(rel, text) {
  const out = text.replace(REPOSITORY_ONLY, '');
  if (MARKER_LINE.test(out)) {
    throw new Error(`${rel} has a repository-only marker line that is malformed or lacks its partner. Write each pair as the lines <!-- repository-only --> and <!-- /repository-only -->.`);
  }
  return out;
}

/** Inline Markdown links, as [text](target). */
const LINK = /\[([^\]\n]*)\]\(([^)\s]+)\)/g;

/** A link to a file the copy leaves out, such as one of Apple's pages, becomes its text: the copy has nothing to open there. */
function unlinkLeftOut(rel, text, shipped) {
  return text.replace(LINK, (link, label, target) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) return link;
    const file = path.posix.join(path.posix.dirname(rel), target.split('#')[0]);
    return shipped.has(file) ? link : label;
  });
}

/**
 * In the copy a page it leaves out is Apple's page, not a file, so buttons.md becomes buttons, with or without the
 * folder before it. The plugin directory reads a name that ends in .md as a web address.
 */
function namePages(text, pages) {
  if (pages.length === 0) return text;
  const named = new RegExp(`(?<![\\w./-])(?:(?:references/)?hig/)?(${pages.map(escapeRegExp).join('|')})\\.md(?![\\w-]|\\.[\\w-])`, 'g');
  return text.replace(named, (_, page) => page);
}

/** The copy as a map from paths relative to SKILL_DIR to their contents. */
async function plannedCopy(root) {
  const { files, pages } = await sourceFiles(root);
  const wrapped = files.filter((rel) => !ACCEPTED.test(rel));
  const taken = wrapped.map((rel) => `${rel}.md`).filter((rel) => files.includes(rel));
  if (taken.length) throw new Error(`The plugin cannot wrap code under a name a root file already has: ${taken.join(', ')}`);
  const shipped = new Set(files.map((rel) => (wrapped.includes(rel) ? `${rel}.md` : rel)));
  const entries = await Promise.all(
    files.map(async (rel) => {
      const bytes = await readFile(path.join(root, rel));
      if (IMAGE.test(rel)) return [rel, bytes];
      const text = utf8Text(rel, bytes); // throws unless it is UTF-8 without NUL bytes
      if (wrapped.includes(rel)) return [`${rel}.md`, Buffer.from(wrapAsMarkdown(rel, text))];
      if (MARKDOWN.test(rel)) {
        const kept = stripRepositoryOnly(rel, text);
        const renamed = nameWrapped(kept, wrapped);
        const unlinked = unlinkLeftOut(rel, renamed, shipped);
        return [rel, Buffer.from(namePages(unlinked, pages))];
      }
      return [rel, bytes];
    }),
  );
  return new Map(entries);
}

/** Differences between SKILL_DIR and what the root says it should hold, as sorted posix paths relative to SKILL_DIR. */
export async function diffMirror(root) {
  const mirror = path.join(root, SKILL_DIR);
  const [planned, copy] = await Promise.all([plannedCopy(root), walk(mirror, '.')]);
  const inCopy = new Set(copy.files);
  const expected = [...planned.keys()].sort();
  const shared = expected.filter((rel) => inCopy.has(rel));
  const same = await Promise.all(
    shared.map(async (rel) => planned.get(rel).equals(await readFile(path.join(mirror, rel)))),
  );
  return {
    missing: expected.filter((rel) => !inCopy.has(rel)),
    changed: shared.filter((_, i) => !same[i]),
    extra: copy.files.filter((rel) => !planned.has(rel)).sort(),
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
  const planned = await plannedCopy(root);
  await assertRealParents(root);
  const mirror = path.join(root, SKILL_DIR);
  await rm(mirror, { recursive: true, force: true });
  await Promise.all(
    [...planned].map(async ([rel, bytes]) => {
      const target = path.join(mirror, rel);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, bytes);
    }),
  );
  return planned.size;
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

/**
 * True when node runs this file directly, false when another module imports it. Both paths are
 * resolved, because node resolves symlinks in the path it runs unless --preserve-symlinks-main is set.
 */
function isMain() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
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
