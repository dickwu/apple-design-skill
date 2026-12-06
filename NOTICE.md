# Notice

## Origin

This skill merges two works:

- **Base:** [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill), MIT License, Copyright (c) 2026 Peilin Wu. Review method, lenses, severity scale, citation format, specialized modes, cross-platform translation, code audit, the generator script, and the Apple guideline pages in `references/hig/`.
- **Added:** a web build track, a token table with sources, a contrast checker, Brazilian Portuguese copy notes, and evaluation prompts. The MIT License in `LICENSE` covers the code and the text written for this fork.

## What this fork adds

| Path | Added or changed |
| --- | --- |
| `references/tokens.md` | Added: one table of values with source class and check date |
| `references/web-build.md` | Added: build track for new HTML/CSS screens |
| `references/pt-br-copy.md` | Added: copy in Brazilian Portuguese, with status for each suggested label |
| `assets/apple-style.css` | Added: tokens and components for web output, light and dark |
| `assets/exemplo.html` | Added: self-contained responsive example |
| `scripts/contrast.mjs` | Added: WCAG contrast checks and token table check, no dependencies |
| `scripts/contrast.test.mjs` | Added: tests for the contrast script |
| `scripts/check-refs.mjs` | Added: checks that referenced paths exist and citations point to real headings |
| `evals/` | Added: 16 prompts in Portuguese with expected and forbidden behaviors. The upstream `.gitignore` excluded this folder; the exclusion is removed. |
| `SKILL.md` | Changed: description sentence, modes table, build mode, language and copy, two working rules, and a fallback for `references/hig/` |
| `AGENTS.md` | Changed: file map rows and checks |
| `references/cross-platform.md` | Changed: section on tokens per framework |
| `README.md` | Changed: fork notice at the top |

## Apple's text

`references/hig/` contains Apple's guideline text, reproduced from developer.apple.com for AI-assisted design review. The MIT License does not cover that text. The upstream repository says the same.

This fork ships in two builds:

- **Full build** (`apple-design.skill`): includes `references/hig/`. For personal use. Do not publish it.
- **Public build** (`apple-design-public.zip`): leaves out Apple's guideline pages and Apple's summaries in `references/hig-lookup.md`. Users generate the pages locally with `node scripts/pull-hig.mjs`, which needs access to developer.apple.com. It keeps `references/hig/liquid-glass.md`, the curated guide the upstream author wrote. Before publishing that file, check that it quotes no more than short phrases from Apple's Liquid Glass page.

Whether publishing the full build is permitted is a question for a lawyer, not for this file.

## Not verified here

- Hex and RGB values for system colors. Apple publishes them as images, so the page text has none.
- Control sizes for visionOS, tvOS, and watchOS. The upstream `accessibility.md` covers iOS, iPadOS, and macOS only. The values in `tokens.md` come from Apple's full Accessibility page, a copy checked on 2026-10-03.
- The content of the Apple Pay and iPhone Duo pages, which the review modes cite. Read them before relying on a specific claim.
- Framework API names in `cross-platform.md`. Check each one against the version of the framework you use.
- Portuguese label strings in `pt-br-copy.md`. They are suggestions until checked against iOS in Portuguese.

## Plugin manifests

`.claude-plugin/`, `.codex-plugin/`, `.agents/`, and `skills/` still point to the upstream repository. Update them before publishing this fork under another name. The packages built for this fork leave these folders out.

## Checks

```bash
node --test scripts/contrast.test.mjs
node scripts/contrast.mjs assets/apple-style.css --tokens references/tokens.md
node scripts/check-refs.mjs
```
