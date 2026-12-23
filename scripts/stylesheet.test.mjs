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

// O plugin não leva a folha de estilo: references/tokens.md traz as mesmas cores, e a tabela de componentes em
// references/web-build.md serve só às instalações do repositório.
const { light } = themeVars(css);
const isColor = (value) => /^(?:#|rgba?\()/.test(value);

test('references/tokens.md lista todas as cores da folha de estilo', async () => {
  const md = await readFile(path.join(root, 'references/tokens.md'), 'utf8');
  const listed = new Set([...md.matchAll(/^\| `(--[\w-]+)` \|/gm)].map((m) => m[1]));
  const missing = Object.keys(light).filter((name) => isColor(light[name]) && !listed.has(name));
  assert.deepEqual(missing, []);
});

const WIDE = '@media (min-width: 900px)';

/** As regras da folha de estilo por trás de cada linha da tabela em web-build.md: [linha, seletor, propriedades, contexto]. */
const COMPONENTS = [
  ['Page', 'body', ['background', 'color', 'font-size', 'line-height']],
  ['Glass surface', '.glass', ['background', 'backdrop-filter', 'border']],
  ['Clear glass', '.glass--clear', ['backdrop-filter']],
  ['Content column', '.screen', ['max-width', 'padding']],
  ['Content column', '.app', ['padding-bottom']],
  ['Toolbar', '.toolbar', ['min-height', 'padding', 'gap']],
  ['Tab bar', '.tabbar', ['width', 'border-radius', 'padding', 'gap', 'bottom']],
  ['Tab', '.tab', ['min-height', 'min-width', 'border-radius', 'gap', 'color', 'font']],
  ['Tab', '.tab[aria-current="page"]', ['color']],
  ['Sidebar', '.split', ['grid-template-columns'], WIDE],
  ['Sidebar', '.sidebar', ['padding', 'gap', 'border-right'], WIDE],
  ['Sidebar row', '.sidebar-item', ['min-height', 'padding', 'border-radius', 'gap', 'color', 'font']],
  ['Sidebar row', '.sidebar-item[aria-current="page"]', ['background', 'color', 'font-weight']],
  ['Button', '.btn', ['min-height', 'min-width', 'padding', 'border-radius', 'gap', 'font', 'transition']],
  ['Button', '.btn:active', ['transform', 'opacity']],
  ['Button styles', '.btn--prominent', ['background']],
  ['Button styles', '.btn--tinted', ['background', 'color']],
  ['Button styles', '.btn--plain', ['color', 'font-weight', 'padding']],
  ['Button styles', '.btn--destructive', ['background']],
  ['Segmented control', '.segmented', ['padding', 'gap', 'border-radius', 'background']],
  ['Segment', '.segmented button', ['min-height', 'min-width', 'padding', 'border-radius', 'color', 'font']],
  ['Segment', '.segmented button[aria-pressed="true"]', ['background']],
  ['Segment', '.segmented button::before, .switch::before', ['inset']],
  ['Switch', '.switch', ['width', 'height', 'background', 'transition']],
  ['Switch', '.switch::after', ['top', 'left', 'width', 'height']],
  ['Switch', '.switch[aria-checked="true"]', ['background']],
  ['Switch', '.switch[aria-checked="true"]::after', ['transform']],
  ['Switch', '.segmented button::before, .switch::before', ['inset']],
  ['List header', '.list-section-header', ['padding', 'font-size', 'color']],
  ['Grouped list', '.list', ['margin', 'background', 'border-radius']],
  ['List row', '.list-row', ['min-height', 'padding', 'gap', 'color']],
  ['List row', '.list-row + .list-row::before', ['left', 'height', 'background']],
  ['List row', '.list-row .chevron', ['color']],
  ['Text field', '.field', ['min-height', 'padding', 'border-radius', 'background', 'color', 'font']],
  ['Text field', '.field::placeholder', ['color']],
  ['Text field', '.field:focus', ['outline']],
  ['Card', '.card', ['background', 'border-radius', 'padding']],
  ['Sheet', '.sheet', ['background', 'border-radius', 'padding']],
  ['Sheet', '.sheet-grabber', ['width', 'height', 'margin', 'background']],
  ['Focus ring', ':focus-visible', ['outline', 'outline-offset']],
  ['Focus ring', ':where(:focus-visible)', ['border-radius']],
  ['Focus ring', '.list-row:focus-visible', ['outline-offset']],
];

/** O que uma declaração define: os tokens de cor pelo nome e os demais números, com rem convertido em px. Ignora 0 e 1. */
function facts(value) {
  const tokens = [...value.matchAll(/var\((--[\w-]+)\)/g)].map((m) => m[1]);
  const numbers = [...value.replace(/var\([^)]*\)/g, '').matchAll(/(\d*\.?\d+)(rem)?/g)]
    .map(([, n, rem]) => String(rem ? n * 16 : Number(n)))
    .filter((n) => n !== '0' && n !== '1');
  return [...tokens.flatMap((name) => (isColor(light[name]) ? [name] : facts(light[name]))), ...numbers];
}

/** Se a linha da tabela traz o token ou o número inteiro, sem confundir 4 com 44 nem 5 com 0.5. */
const states = (row, fact) =>
  fact.startsWith('--') ? row.includes(`\`${fact}\``) : new RegExp(`(?<![\\d.])${fact.replace('.', '\\.')}(?!\\d|\\.\\d)`).test(row);

test('a tabela de componentes em references/web-build.md traz os valores da folha de estilo', async () => {
  const md = await readFile(path.join(root, 'references/web-build.md'), 'utf8');
  const rows = new Map(md.split('\n').filter((l) => l.startsWith('| ')).map((l) => [l.split('|')[1].trim(), l]));
  const rules = readBlocks(css);
  const problems = COMPONENTS.flatMap(([name, selector, props, context = '']) => {
    const row = rows.get(name);
    if (!row) return [`${name}: sem linha na tabela`];
    const rule = rules.find((b) => b.selector === selector && b.context.join() === context);
    return props.flatMap((prop) => {
      const value = rule?.decls[prop];
      if (!value) return [`${name}: ${selector} não define ${prop} na folha de estilo`];
      return facts(value).filter((fact) => !states(row, fact)).map((fact) => `${name}: falta ${fact} (${selector}, ${prop}: ${value})`);
    });
  });
  assert.deepEqual(problems, []);
});
