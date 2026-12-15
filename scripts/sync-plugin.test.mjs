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

test('sync copies the skill into the plugin folder and leaves out the scripts and the rest', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    assert.deepEqual(await listFiles(path.join(root, SKILL_DIR)), [
      'SKILL.md',
      'assets/apple-style.css.md',
      'references/hig/liquid-glass.md',
      'references/tokens.md',
    ]);
    assert.equal(await readFile(path.join(root, SKILL_DIR, 'references/tokens.md'), 'utf8'), '# Tokens\n');
  }));

test('sync wraps a file the plugin directory refuses in a Markdown code block', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    const wrapped = await readFile(path.join(root, SKILL_DIR, 'assets/apple-style.css.md'), 'utf8');
    assert.match(wrapped, /^# apple-style\.css\n/);
    assert.ok(wrapped.endsWith('\n```css\n:root {}\n```\n'), wrapped);
  }));

test('the code fence is longer than any run of backticks in the code', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'assets/exemplo.html'), '<pre>```js\nx\n```</pre>');
    await syncMirror(root);
    const wrapped = await readFile(path.join(root, SKILL_DIR, 'assets/exemplo.html.md'), 'utf8');
    assert.ok(wrapped.endsWith('\n````html\n<pre>```js\nx\n```</pre>\n````\n'), wrapped);
  }));

test('Markdown in the copy names the wrapped file', () =>
  withRepo(async (root) => {
    await writeFile(
      path.join(root, 'SKILL.md'),
      'Start from `assets/apple-style.css`. Edit assets/apple-style.css. Keep assets/apple-style.css.md.\n',
    );
    await syncMirror(root);
    assert.equal(
      await readFile(path.join(root, SKILL_DIR, 'SKILL.md'), 'utf8'),
      'Start from `assets/apple-style.css.md`. Edit assets/apple-style.css.md. Keep assets/apple-style.css.md.\n',
    );
  }));

test('Markdown in the copy keeps paths that only contain or extend a wrapped path', () =>
  withRepo(async (root) => {
    const text = 'See src/assets/apple-style.css, assets/apple-style.css.map, and assets/apple-style.css-dark.\n';
    await writeFile(path.join(root, 'SKILL.md'), text);
    await syncMirror(root);
    assert.equal(await readFile(path.join(root, SKILL_DIR, 'SKILL.md'), 'utf8'), text);
  }));

test('a wrapped name with $ patterns is written as it is', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'assets/price$&.css'), ':root {}\n');
    await writeFile(path.join(root, 'SKILL.md'), 'See `assets/price$&.css`.\n');
    await syncMirror(root);
    assert.equal(await readFile(path.join(root, SKILL_DIR, 'SKILL.md'), 'utf8'), 'See `assets/price$&.css.md`.\n');
  }));

test('Markdown with an upper-case extension also names the wrapped file', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'references/NOTES.MD'), 'Start from assets/apple-style.css.\n');
    await syncMirror(root);
    assert.equal(
      await readFile(path.join(root, SKILL_DIR, 'references/NOTES.MD'), 'utf8'),
      'Start from assets/apple-style.css.md.\n',
    );
  }));

test('sync leaves text marked repository-only out of the copy', () =>
  withRepo(async (root) => {
    await writeFile(
      path.join(root, 'references/tokens.md'),
      'Before.\n\n<!-- repository-only -->\nRun `node scripts/contrast.mjs`.\n<!-- /repository-only -->\n\nAfter.\n',
    );
    await syncMirror(root);
    assert.equal(await readFile(path.join(root, SKILL_DIR, 'references/tokens.md'), 'utf8'), 'Before.\n\nAfter.\n');
  }));

test('sync refuses marker lines that are almost right instead of shipping their text', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'SKILL.md'), 'A\n<!--repository-only-->\nRun it.\n<!--/repository-only-->\n');
    await assert.rejects(syncMirror(root), /SKILL\.md/);
  }));

test('sync refuses a copied text file that is not UTF-8', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'references/data.json'), Buffer.from([0x7b, 0x00, 0xff, 0x7d]));
    await assert.rejects(syncMirror(root), /references\/data\.json/);
  }));

test('sync refuses a repository-only marker that is never closed', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'SKILL.md'), '<!-- repository-only -->\nRun it.\n');
    await assert.rejects(syncMirror(root), /SKILL\.md/);
  }));

test('sync refuses to wrap a file that is not UTF-8 text', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'assets/font.woff2'), Buffer.from([0x77, 0x4f, 0x46, 0x32, 0x00, 0xff, 0xfe]));
    await assert.rejects(syncMirror(root), /assets\/font\.woff2/);
  }));

test('a wrapped file keeps the line endings of its code', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'assets/apple-style.css'), ':root {}\r\n');
    await syncMirror(root);
    const wrapped = await readFile(path.join(root, SKILL_DIR, 'assets/apple-style.css.md'), 'utf8');
    assert.equal(wrapped.replaceAll('\r\n', '').includes('\n'), false, JSON.stringify(wrapped));
  }));

test('sync refuses a file whose wrapped name another file already has', () =>
  withRepo(async (root) => {
    await writeFile(path.join(root, 'assets/apple-style.css.md'), '# Notes\n');
    await assert.rejects(syncMirror(root), /assets\/apple-style\.css\.md/);
  }));

test('the copy names a page it leaves out without the file extension', () =>
  withRepo(async (root) => {
    const skill = 'Cite `buttons.md › Style`. Load `hig/buttons.md` or `references/hig/buttons.md`, `references/tokens.md`, and `liquid-glass.md`.\n';
    await writeFile(path.join(root, 'SKILL.md'), skill);
    await syncMirror(root);
    const copy = await readFile(path.join(root, SKILL_DIR, 'SKILL.md'), 'utf8');
    assert.equal(copy, 'Cite `buttons › Style`. Load `buttons` or `buttons`, `references/tokens.md`, and `liquid-glass.md`.\n');
  }));

test('a link to a page the copy leaves out becomes its text', () =>
  withRepo(async (root) => {
    const guide = '# Liquid Glass\n\n> Curated guide\n\nSee [Buttons](buttons.md#style) and [Tokens](../tokens.md).\n';
    await writeFile(path.join(root, 'references/hig/liquid-glass.md'), guide);
    await syncMirror(root);
    const copy = await readFile(path.join(root, SKILL_DIR, 'references/hig/liquid-glass.md'), 'utf8');
    assert.match(copy, /See Buttons and \[Tokens\]\(\.\.\/tokens\.md\)\./);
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

test('the check reports an asset edited after the sync under its wrapped name', () =>
  withRepo(async (root) => {
    await syncMirror(root);
    await writeFile(path.join(root, 'assets/apple-style.css'), ':root{}\n\n');
    assert.deepEqual(await diffMirror(root), { ...clean, changed: ['assets/apple-style.css.md'] });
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

test('the command line also runs through a symlinked folder, with or without --preserve-symlinks-main', () =>
  withRepo(async (root) => {
    await copyFile(syncScript, path.join(root, 'scripts/sync-plugin.mjs'));
    const outside = await mkdtemp(path.join(tmpdir(), 'sync-plugin-link-'));
    try {
      const linked = path.join(outside, 'repo');
      await symlink(root, linked);
      for (const flags of [[], ['--preserve-symlinks-main']]) {
        const run = spawnSync(process.execPath, [...flags, path.join(linked, 'scripts/sync-plugin.mjs'), '--check'], { encoding: 'utf8' });
        const how = flags.join(' ') || 'no option';
        assert.equal(run.status, 1, `${how}: a missing copy is a difference\n${run.stdout}${run.stderr}`);
        assert.match(run.stdout, /is out of date/, how);
      }
    } finally {
      await rm(outside, { recursive: true, force: true });
    }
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

/**
 * What the plugin directory takes from a publisher that is not a Verified organization, and can check. Its validation
 * also takes PNG, JPEG, GIF, WebP, and ICO images, but its automated review can't check those or fonts, and refuses a
 * version that has one. So the plugin's one picture is an SVG.
 */
const ACCEPTED = /\.(md|txt|json|ya?ml|svg)$/i;

test('the committed plugin holds only file types the plugin directory accepts', async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const files = (await listFiles(pluginDir)).filter((rel) => path.posix.basename(rel) !== '.DS_Store');
  assert.deepEqual(files.filter((rel) => !ACCEPTED.test(rel)), [], 'only Markdown, text, JSON, YAML, and SVG: no bitmap image or font');
  const contents = await Promise.all(files.map((rel) => readFile(path.join(pluginDir, rel))));
  assert.deepEqual(files.filter((_, i) => contents[i].subarray(0, 2).toString() === '#!'), [], 'no file starts with #!');
  const utf8 = new TextDecoder('utf-8', { fatal: true });
  const isText = (bytes) => {
    try {
      return !utf8.decode(bytes).includes('\0');
    } catch {
      return false;
    }
  };
  assert.deepEqual(files.filter((_, i) => !isText(contents[i])), [], 'every file is UTF-8 text without NUL bytes');
  const bytes = contents.reduce((sum, b) => sum + b.length, 0);
  assert.ok(bytes <= 500 * 1024, `${bytes} bytes; the directory allows 500 KiB`);
});

/**
 * Top-level fields of the Claude manifest that the plugin directory accepts from a publisher that is not a Verified
 * organization: the ones this plugin uses, which its check let through, and the five more its rules name. It refused
 * network.
 */
const MANIFEST_FIELDS = new Set([
  'name', 'displayName', 'version', 'description', 'author', 'homepage', 'repository', 'license',
  'keywords', 'icon', 'supportUrl', 'skills',
  'categories', 'tags', 'contributors', '_comment', '$comment',
]);

test('the Claude manifest has only fields the plugin directory accepts', async () => {
  const manifestPath = path.join(repoRoot, SKILL_DIR.split('/')[0], '.claude-plugin', 'plugin.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  assert.deepEqual(
    Object.keys(manifest).filter((field) => !MANIFEST_FIELDS.has(field)),
    [],
    'the directory takes other fields only from Verified organizations; confirm it accepts one before adding it here',
  );
});

test("the display names name the plugin's author as its maker", async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const manifest = async (rel) => JSON.parse(await readFile(path.join(pluginDir, rel), 'utf8'));
  const claude = await manifest('.claude-plugin/plugin.json');
  const codex = await manifest('.codex-plugin/plugin.json');
  const maker = claude.author.name;
  assert.deepEqual(
    [codex.interface.displayName, codex.author.name, codex.interface.developerName],
    [claude.displayName, maker, maker],
    'Claude and Codex show the same name and maker',
  );
  assert.ok(
    /\bunofficial\b/i.test(claude.displayName) || claude.displayName.endsWith(` by ${maker}`),
    `the directory flags Apple's name unless the display name adds Unofficial or the author, ${maker}`,
  );
});

/** The elements of an SVG that only draws: shapes, text, gradients, and filters. The plugin directory takes no other SVG. */
const SVG_DRAWS = /^(?:svg|defs|g|rect|circle|ellipse|line|polyline|polygon|path|text|tspan|linearGradient|radialGradient|stop|filter|fe(?!Image)[A-Z]\w*)$/;

test("the plugin's one picture is its icon, an SVG, which is Codex's logo too", async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const manifest = async (rel) => JSON.parse(await readFile(path.join(pluginDir, rel), 'utf8'));
  const icon = path.posix.normalize((await manifest('.claude-plugin/plugin.json')).icon);
  const svgs = (await listFiles(pluginDir)).filter((rel) => /\.svg$/i.test(rel));
  assert.deepEqual(svgs, [icon], "the directory's automated review can't check a bitmap image, so the icon is an SVG");
  assert.equal(path.posix.normalize((await manifest('.codex-plugin/plugin.json')).interface.logo), icon, 'Codex shows the same icon');
});

test('the icon only draws, which is all the plugin directory takes in an SVG', async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const { icon } = JSON.parse(await readFile(path.join(pluginDir, '.claude-plugin/plugin.json'), 'utf8'));
  assert.match(icon, /\.svg$/i, 'the icon is an SVG');
  const svg = await readFile(path.join(pluginDir, icon), 'utf8');
  const elements = [...new Set([...svg.matchAll(/<([A-Za-z][\w:.-]*)/g)].map((m) => m[1]))];
  assert.deepEqual(elements.filter((name) => !SVG_DRAWS.test(name)), [], 'only shapes, text, gradients, and filters');
  assert.doesNotMatch(svg, /<[!?]/, 'no document type, comment, or processing instruction');
  assert.doesNotMatch(svg, /\s(?:on\w+|(?:xlink:)?href)\s*=|data:|url\((?!#)/i, 'no script, link, or embedded image');
  assert.ok(Buffer.byteLength(svg) <= 256 * 1024, 'the directory takes an SVG of at most 256 KiB');
});

/**
 * Text the plugin directory takes out of a plugin whose publisher is not a Verified organization: web addresses,
 * commands, and the names that go with them. Its check matches words and names only some of the files, so these
 * patterns are the kinds it listed, as far as they have turned up here.
 */
const DIRECTORY_TAKES_OUT = [
  [/\bhttps?:\/\/|\bwww\./i, 'a web address'],
  [/\b[a-z0-9-]+\.(?:com|org|net|io|dev|app)\b/i, 'a bare domain'],
  [/[\w.+-]+@[\w-]+\.[a-z]{2,}/i, 'an email address'],
  [/@[\w-]+\/[\w-]+/, 'a scoped package name'],
  [/\b(?:un)?install|\bdownload/i, 'an install or download step'],
  [/\b(?:npm|npx|pnpm|yarn|pip3?|brew|cargo|crate)\b/, 'a package manager'],
  [/`(?:grep|rg|curl|wget|git|node|sudo)\b/, 'a shell command'],
  [/\$\{?[A-Z_]{2,}/, 'a variable'],
  [/&#x?[0-9a-f]+;|\\u[0-9a-f]{4}/i, 'a character code'],
  [/\.mcp\.json|\.env\b|Info\.plist|\.gitattributes|\b(?:CLAUDE|AGENTS)\.md\b/, 'a settings or agent file'],
];

/** The plugin's text files as [path, text], without what the directory lets stay: the manifest's link fields and the SVG namespace. */
async function pluginTexts(pluginDir) {
  const files = (await listFiles(pluginDir)).filter((rel) => path.posix.basename(rel) !== '.DS_Store');
  return Promise.all(files.map(async (rel) => {
    const text = await readFile(path.join(pluginDir, rel), 'utf8');
    if (rel === '.claude-plugin/plugin.json') {
      const { homepage, repository, supportUrl, author: { url, ...author }, ...rest } = JSON.parse(text);
      return [rel, JSON.stringify({ ...rest, author }, null, 2)];
    }
    return [rel, /\.svg$/i.test(rel) ? text.replace('xmlns="http://www.w3.org/2000/svg"', '') : text];
  }));
}

test('no text in the plugin holds what the plugin directory takes out', async () => {
  const texts = await pluginTexts(path.join(repoRoot, SKILL_DIR.split('/')[0]));
  const found = texts.flatMap(([rel, text]) =>
    text.split('\n').flatMap((line, i) =>
      DIRECTORY_TAKES_OUT.filter(([pattern]) => pattern.test(line)).map(([, what]) => `${rel}:${i + 1} has ${what}`),
    ),
  );
  assert.deepEqual(found, [], 'web addresses can stay only in the README and in the link fields of plugin.json');
});

test('the plugin names no Markdown file that it leaves out', async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const files = await listFiles(pluginDir);
  const shipped = new Set(files.map((rel) => path.posix.basename(rel)));
  const texts = await Promise.all(files.filter((rel) => /\.md$/i.test(rel)).map((rel) => readFile(path.join(pluginDir, rel), 'utf8')));
  const named = new Set(texts.flatMap((text) => text.match(/[\w<>-]+(?:\.[\w-]+)*\.md\b/g) ?? []));
  assert.deepEqual([...named].filter((name) => !shipped.has(name)).sort(), [], 'the directory reads a name such as buttons.md as a web address');
});

/** Markdown without its code: fenced blocks, and code spans, which can run on to the next line of a paragraph. */
function withoutCode(markdown) {
  return markdown
    .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '')
    .split(/\n[ \t]*\n/)
    .map((paragraph) => paragraph.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g, ''))
    .join('\n\n');
}

test("outside code formatting, a dotted name in the plugin's Markdown is the name of one of its files", async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const files = await listFiles(pluginDir);
  const own = new Set(files.map((rel) => path.posix.basename(rel)).flatMap((name) => [name, name.replace(/\.md$/i, '')]));
  const found = [];
  for (const rel of files.filter((f) => /\.md$/i.test(f))) {
    const text = withoutCode(await readFile(path.join(pluginDir, rel), 'utf8'));
    const dotted = text.match(/(?<![\w./-])[A-Za-z0-9][\w-]*(?:\.[A-Za-z][\w-]*)*\.[A-Za-z][\w-]+/g) ?? [];
    found.push(...dotted.filter((name) => !own.has(name)).map((name) => `${rel}: ${name}`));
  }
  assert.deepEqual(found, [], 'the directory flags code that looks like a web address, such as window.top');
});

test("every link in the plugin's Markdown leads to a file the plugin ships", async () => {
  const pluginDir = path.join(repoRoot, SKILL_DIR.split('/')[0]);
  const files = await listFiles(pluginDir);
  const dead = [];
  for (const rel of files.filter((f) => /\.md$/i.test(f))) {
    const text = await readFile(path.join(pluginDir, rel), 'utf8');
    for (const [, target] of text.matchAll(/\]\(([^)\s#][^)\s]*)\)/g)) {
      const file = path.posix.join(path.posix.dirname(rel), target.split('#')[0]);
      if (!files.includes(file)) dead.push(`${rel} links to ${target}`);
    }
  }
  assert.deepEqual(dead, [], "a link the copy can't follow is a web address or a page the copy leaves out");
});

/** A command line of a shell or an interpreter, which the plugin directory reads for the files it names. */
const COMMAND = /^(?:\$ )?(?:node|npx|python3?|bash|sh|zsh|deno|bun|ruby|perl)\s/;

test("no command in the plugin's text names a file the plugin ships", async () => {
  const skillDir = path.join(repoRoot, SKILL_DIR);
  const files = await listFiles(skillDir);
  const shipped = new Set(files);
  const named = [];
  for (const rel of files.filter((f) => /\.md$/i.test(f))) {
    const text = await readFile(path.join(skillDir, rel), 'utf8');
    const lines = [
      ...[...text.matchAll(/^```(?:bash|sh|shell|zsh|console)\b[^\n]*\n([\s\S]*?)^```/gm)].flatMap((m) => m[1].split('\n')),
      ...[...text.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]),
    ];
    for (const line of lines.map((l) => l.trim()).filter((l) => COMMAND.test(l))) {
      named.push(...line.split(/\s+/).filter((token) => shipped.has(token)).map((token) => `${rel}: ${token}`));
    }
  }
  assert.deepEqual(named, []);
});

test('check-refs passes on the committed plugin folder and names what the copy leaves out', () => {
  const result = spawnSync(process.execPath, [path.join(here, 'check-refs.mjs'), path.join(repoRoot, SKILL_DIR)], {
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /AGENTS\.md/);
  assert.match(result.stdout, /evals\/README\.md/);
  assert.doesNotMatch(result.stdout, /não incluído/, 'the copy cites no page as a file');
  assert.doesNotMatch(result.stdout, /scripts\//, 'the copy names no script');
});
