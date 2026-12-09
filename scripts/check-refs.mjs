#!/usr/bin/env node
/**
 * check-refs.mjs — checks the skill's internal references. No dependencies.
 *
 * 1. Every path written in backticks that starts with references/, assets/, scripts/,
 *    or evals/ must exist. Paths with placeholders (<page>, *) are skipped.
 * 2. Every citation written as `file.md › Heading` must point to a file that exists and
 *    to a heading with that exact text (the last segment after ›).
 *
 * references/hig/ and scripts/ are optional. The plugin bundles neither Apple's text nor the
 * scripts; paths and citations into a folder it leaves out are reported as skipped, not failed.
 *
 * Usage: node scripts/check-refs.mjs                               (checks the repository root)
 *        node scripts/check-refs.mjs plugin/skills/apple-design    (checks the plugin's copy)
 * Exit code 1 on any failure. Requires Node 18 or newer.
 */

import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = 'Uso: node scripts/check-refs.mjs [pasta da skill]';
const args = process.argv.slice(2);
if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
  console.log(USAGE);
  process.exit(0);
}
if (args.length > 1 || args[0]?.startsWith('-')) {
  console.error(USAGE);
  process.exit(1);
}
const root = path.resolve(args[0] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const exists = async (p) => stat(p).then(() => true, () => false);
if (!(await exists(path.join(root, 'SKILL.md')))) {
  console.error(`Não há SKILL.md em ${root}. Indique a pasta da skill.`);
  process.exit(1);
}

async function listMarkdown(dir) {
  if (!(await exists(dir))) return [];
  const out = [];
  for (const name of await readdir(dir)) {
    if (name.endsWith('.md')) out.push(path.join(dir, name));
  }
  return out;
}

// The plugin's copy in plugin/skills/apple-design/ has no AGENTS.md or evals/, so those two are optional.
const optional = ['AGENTS.md', 'evals/README.md'].map((rel) => path.join(root, rel));
const present = await Promise.all(optional.map(exists));
const sources = [
  path.join(root, 'SKILL.md'),
  ...optional.filter((_, i) => present[i]),
  ...(await listMarkdown(path.join(root, 'references'))),
];

// references/hig/ counts as bundled when most of its pages are present (the public build keeps only the curated liquid-glass.md).
const higFiles = await listMarkdown(path.join(root, 'references/hig'));
const hasHig = higFiles.length > 10;
// The plugin ships no scripts, so its copy has no scripts/ folder.
const hasScripts = await exists(path.join(root, 'scripts'));
const problems = [];
const skipped = optional.filter((_, i) => !present[i]).map((p) => `${path.relative(root, p)} (ausente nesta pasta)`);
let pathCount = 0;
let citationCount = 0;

const headingsCache = new Map();
async function headings(file) {
  if (!headingsCache.has(file)) {
    const text = await readFile(file, 'utf8');
    const set = new Set();
    for (const line of text.split('\n')) {
      const m = line.match(/^#{1,6}\s+(.*?)\s*$/);
      if (m) set.add(m[1].replace(/\s+/g, ' ').trim());
    }
    headingsCache.set(file, set);
  }
  return headingsCache.get(file);
}

for (const src of sources) {
  const rel = path.relative(root, src);
  const text = await readFile(src, 'utf8');

  // 1. paths
  for (const m of text.matchAll(/`((?:references|assets|scripts|evals)\/[^`\s]+)`/g)) {
    const p = m[1];
    if (/[<*…]/.test(p)) continue;
    pathCount += 1;
    if (await exists(path.join(root, p))) continue;
    const appleText = p.startsWith('references/hig/') || p === 'references/hig-lookup.md';
    if (appleText && !hasHig) {
      skipped.push(`${rel}: ${p} (references/hig/ não incluído nesta distribuição)`);
    } else if (p.startsWith('scripts/') && !hasScripts) {
      skipped.push(`${rel}: ${p} (scripts/ não incluído nesta distribuição)`);
    } else {
      problems.push(`${rel}: caminho inexistente ${p}`);
    }
  }

  // 2. citations
  for (const m of text.matchAll(/`([a-z0-9-]+\.md)\s*›\s*([^`]+)`/g)) {
    const [, file, trail] = m;
    if (file === 'file.md') continue; // documentation example, not a citation
    const heading = trail.split('›').pop().replace(/\s+/g, ' ').trim();
    if (/[<>]/.test(heading)) continue; // placeholder such as <Heading>
    citationCount += 1;
    const candidates = [path.join(root, 'references/hig', file), path.join(root, 'references', file)];
    const target = (await Promise.all(candidates.map(exists))).findIndex(Boolean);
    if (target === -1) {
      if (!hasHig) {
        skipped.push(`${rel}: ${file} (citação para o HIG, não incluído)`);
      } else {
        problems.push(`${rel}: arquivo não encontrado para a citação \`${file}\``);
      }
      continue;
    }
    const set = await headings(candidates[target]);
    if (!set.has(heading)) {
      problems.push(`${rel}: título "${heading}" não existe em ${path.relative(root, candidates[target])}`);
    }
  }
}

console.log(`Caminhos verificados: ${pathCount}`);
console.log(`Citações verificadas: ${citationCount}`);
if (skipped.length) {
  console.log(`\nIgnoradas (${skipped.length}):`);
  for (const s of [...new Set(skipped)]) console.log(`  - ${s}`);
}
if (problems.length) {
  console.log(`\nFalhas (${problems.length}):`);
  for (const p of problems) console.log(`  FALHA ${p}`);
  process.exitCode = 1;
} else {
  console.log('\nNenhuma falha.');
}
