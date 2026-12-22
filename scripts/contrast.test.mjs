// Run with: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseColor,
  composite,
  contrastRatio,
  themeVars,
  textPairs,
  checkTokenTable,
} from './contrast.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const white = { r: 255, g: 255, b: 255, a: 1 };
const black = { r: 0, g: 0, b: 0, a: 1 };

test('preto sobre branco dá 21:1', () => {
  assert.equal(Math.round(contrastRatio(black, white) * 100) / 100, 21);
});

test('cinza #999999 sobre branco dá cerca de 2,85:1 (abaixo de 4,5:1)', () => {
  const r = contrastRatio(parseColor('#999999'), white);
  assert.ok(Math.abs(r - 2.85) < 0.02, `obtido ${r}`);
});

test('azul de sistema #007aff com texto branco fica abaixo de 4,5:1', () => {
  const r = contrastRatio(white, parseColor('#007aff'));
  assert.ok(Math.abs(r - 4.02) < 0.02, `obtido ${r}`);
  assert.ok(r < 4.5);
});

test('rgba compõe corretamente sobre branco', () => {
  const c = composite(parseColor('rgba(60, 60, 67, 0.6)'));
  assert.equal(Math.round(c.r), Math.round(0.6 * 60 + 0.4 * 255));
  assert.equal(Math.round(c.b), Math.round(0.6 * 67 + 0.4 * 255));
});

test('lê tokens claros e escuros, ignorando overrides de contraste', () => {
  const css = `
    :root { --label: #000000; --bg-cell: #ffffff; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { --label: #ffffff; --bg-cell: #1c1c1e; }
    }
    @media (prefers-contrast: more) and (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { --label: #ff0000; }
    }
    :root[data-theme="dark"] { --bg-cell: #000000; }
  `;
  const v = themeVars(css);
  assert.equal(v.light['--label'], '#000000');
  assert.equal(v.dark['--label'], '#ffffff', 'contraste não deve vazar para o escuro padrão');
  assert.equal(v.dark['--bg-cell'], '#000000', 'data-theme manual sobrescreve o automático');
});

test('um par reprovado é detectado', () => {
  const vars = {
    '--bg-grouped': '#ffffff', '--bg-cell': '#ffffff', '--fill-2': 'rgba(120, 120, 128, 0.12)',
    '--label': '#000000', '--label-2': 'rgba(60, 60, 67, 0.6)', '--placeholder': 'rgba(60, 60, 67, 0.3)',
    '--accent-fill': '#007aff', '--accent-text': '#007aff',
  };
  const pairs = textPairs(vars);
  const secundario = pairs.find((p) => p.name === 'texto secundário / célula');
  assert.ok(contrastRatio(secundario.fg, secundario.bg) < 4.5);
  const branco = pairs.find((p) => p.name === 'branco / botão prominente');
  assert.ok(contrastRatio(branco.fg, branco.bg) < 4.5);
});

test('a folha do skill passa em todos os pares de texto, claro e escuro', async () => {
  const css = await readFile(path.join(root, 'assets/apple-style.css'), 'utf8');
  const v = themeVars(css);
  for (const [mode, vars] of [['claro', v.light], ['escuro', v.dark]]) {
    for (const pair of textPairs(vars)) {
      const r = contrastRatio(pair.fg, pair.bg);
      assert.ok(r >= 4.5, `${mode} / ${pair.name}: ${r.toFixed(2)}:1`);
    }
  }
});

test('sem --red-fill, como nas folhas feitas da versão anterior, o botão destrutivo é conferido com --red', async () => {
  const css = await readFile(path.join(root, 'assets/apple-style.css'), 'utf8');
  const v = themeVars(css.replace(/^\s*--red-fill:.*\n/gm, ''));
  for (const [mode, vars] of [['claro', v.light], ['escuro', v.dark]]) {
    assert.equal(vars['--red-fill'], undefined);
    const pair = textPairs(vars).find((p) => p.name === 'branco / botão destrutivo');
    assert.ok(pair, `${mode}: par não verificado`);
    assert.deepEqual(pair.bg, composite(parseColor(vars['--red'])), mode);
  }
});

test('references/tokens.md bate com assets/apple-style.css', async () => {
  const css = await readFile(path.join(root, 'assets/apple-style.css'), 'utf8');
  const md = await readFile(path.join(root, 'references/tokens.md'), 'utf8');
  const { rows, problems } = checkTokenTable(md, css);
  assert.ok(rows >= 5, `só ${rows} linhas de token encontradas`);
  assert.deepEqual(problems, []);
});

test('roda pela linha de comando também quando chamado por um link simbólico, com ou sem --preserve-symlinks-main', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'contrast-'));
  try {
    const link = path.join(dir, 'contrast.mjs');
    await symlink(path.join(here, 'contrast.mjs'), link);
    for (const flags of [[], ['--preserve-symlinks-main']]) {
      const result = spawnSync(process.execPath, [...flags, link, '--fg', '#999999', '--bg', '#ffffff'], { encoding: 'utf8' });
      const how = flags.join(' ') || 'sem opções';
      assert.equal(result.status, 1, `${how}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
      assert.match(result.stdout, /2\.85:1/, how);
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
