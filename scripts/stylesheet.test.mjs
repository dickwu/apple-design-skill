// Run with: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { contrastRatio, readBlocks, textPairs, themeVars } from './contrast.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const css = await readFile(path.join(root, 'assets/apple-style.css'), 'utf8');

test('nenhuma entrelinha em px, para as linhas não se sobreporem quando o texto cresce', () => {
  const fixed = readBlocks(css)
    .filter((b) => /px$/.test(b.decls['line-height'] ?? ''))
    .map((b) => `${b.selector}: ${b.decls['line-height']}`);
  assert.deepEqual(fixed, []);
});

test('o botão destrutivo usa --red-fill, que passa com texto branco no claro e no escuro', () => {
  const button = readBlocks(css).find((b) => b.selector === '.btn--destructive');
  assert.equal(button.decls.background, 'var(--red-fill)');
  const v = themeVars(css);
  for (const [mode, vars] of [['claro', v.light], ['escuro', v.dark]]) {
    const pair = textPairs(vars).find((p) => p.name === 'branco / botão destrutivo');
    assert.ok(pair, `${mode}: par não verificado`);
    const r = contrastRatio(pair.fg, pair.bg);
    assert.ok(r >= 4.5, `${mode}: ${r.toFixed(2)}:1`);
  }
});

test('assets/exemplo.html contém a folha de estilo sem diferenças', async () => {
  const html = await readFile(path.join(root, 'assets/exemplo.html'), 'utf8');
  assert.ok(html.includes(css.trim()), 'copie assets/apple-style.css para o <style> do exemplo');
});
