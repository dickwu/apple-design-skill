// Run with: node --test scripts/
// Runs the pull script on a small made-up cache, so the tests need no network.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SECTIONS = ['getting-started', 'foundations', 'patterns', 'components', 'inputs', 'technologies'];

const paragraph = (...inlineContent) => ({ type: 'paragraph', inlineContent });
const text = (value) => ({ type: 'text', text: value });
const image = (identifier, caption) => ({
  type: 'image',
  identifier,
  ...(caption ? { metadata: { abstract: [text(caption)] } } : {}),
});

/** Pulls one page whose table has a row per image, and returns the row's second cell for each. */
async function pullTable(images, { before = [] } = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'pull-hig-'));
  try {
    const cache = path.join(dir, 'cache');
    await mkdir(cache);
    const pageId = 'doc://com.apple.HIG/swatches';
    for (const slug of SECTIONS) {
      const listed = slug === 'foundations';
      await writeFile(path.join(cache, `${slug}.json`), JSON.stringify({
        metadata: { title: slug },
        topicSections: listed ? [{ identifiers: [pageId] }] : [],
        references: listed
          ? { [pageId]: { role: 'article', title: 'Swatches', url: '/design/human-interface-guidelines/swatches' } }
          : {},
      }));
    }
    const rows = [
      [[paragraph(text('Name'))], [paragraph(text('Image'))]],
      ...images.map((entry, i) => [[paragraph(text(`row ${i}`))], [paragraph(image(entry.id, entry.caption))]]),
    ];
    await writeFile(path.join(cache, 'swatches.json'), JSON.stringify({
      metadata: { title: 'Swatches', customMetadata: { 'supported-platforms': 'ios,macos' } },
      primaryContentSections: [{ kind: 'content', content: [...before, { type: 'table', header: 'row', rows }] }],
      references: Object.fromEntries(images.map(({ id, alt }) => [id, { type: 'image', identifier: id, alt }])),
    }));
    const out = path.join(dir, 'hig');
    const args = ['--cache', cache, '--out', out, '--lookup', path.join(dir, 'lookup.md')];
    const result = spawnSync(process.execPath, [path.join(root, 'scripts/pull-hig.mjs'), ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    const page = await readFile(path.join(out, 'swatches.md'), 'utf8');
    return { page, cells: [...page.matchAll(/^\| row \d+ \| (.*) \|$/gm)].map((m) => m[1]) };
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test('a color swatch in a table keeps the RGB value from its description, with the hex value', async () => {
  const { cells } = await pullTable([
    { id: 'blue-light.png', alt: 'R-0,G-136,B-255' },
    { id: 'blue-dark.png', alt: 'R-0, G-145, B-255' },
    { id: 'not-a-color.png', alt: 'R-0,G-136,B-999' },
  ]);
  assert.deepEqual(cells, ['`#0088ff` (R-0,G-136,B-255)', '`#0091ff` (R-0, G-145, B-255)', '*R-0,G-136,B-999*']);
});

test('any other image in a table is replaced by its caption, its description, or its file name, in that order', async () => {
  const { cells } = await pullTable([
    { id: 'icon-cut.png', alt: 'An icon showing a pair of scissors.', caption: 'Cut' },
    { id: 'icon-cut-2.png', alt: 'An icon showing a pair of scissors.' },
    { id: 'icon-cut-3.png' },
    { id: 'checkmark.png', alt: 'A check mark.' },
  ]);
  assert.deepEqual(cells, ['*Cut*', '*An icon showing a pair of scissors.*', '*image: icon cut 3*', '✓']);
});

test('images outside tables are still dropped', async () => {
  const { page } = await pullTable([{ id: 'photo.png', alt: 'A photo.' }], {
    before: [paragraph(text('Intro.'), image('photo.png'))],
  });
  assert.equal(page.match(/A photo\./g).length, 1);
});

test('every system color and gray in color.md has its value', async () => {
  const page = await readFile(path.join(root, 'references/hig/color.md'), 'utf8');
  // 12 colors and 6 grays, each in 4 variants, as of December 2026. Apple may add more.
  assert.ok((page.match(/`#[0-9a-f]{6}` \(R-\d+,\s*G-\d+,\s*B-\d+\)/g) ?? []).length >= 72);
  assert.doesNotMatch(page, /\*image: /);
});

test('the color table in references/tokens.md has the values of color.md', async () => {
  const values = async (file, row) => {
    const page = await readFile(path.join(root, file), 'utf8');
    return Object.fromEntries([...page.matchAll(row)].map(([line, name]) => [name, line.match(/#[0-9a-f]{6}/g)]));
  };
  const apple = await values('references/hig/color.md', /^\| [^|]+ \| \[(\w+)\]\([^)]*\) \| `#.*$/gm);
  const tokens = await values('references/tokens.md', /^\| `(\w+)` \| `#.*$/gm);
  assert.ok(Object.keys(apple).length > 0, 'no color rows found in color.md: did its table change?');
  assert.deepEqual(tokens, apple, 'copy the new values from color.md into references/tokens.md');
});
