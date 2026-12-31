# AGENTS.md

Operating manual for AI agents working in this repository, or using it from another project.

## What this repository is

Apple Design Skill: a design-review skill (`SKILL.md`) backed by 123 pages of Apple's Human
Interface Guidelines pulled from developer.apple.com into `references/hig/`, one curated guide,
a generated lookup table, and the script that regenerates all of it. The same skill ships as a
Claude Code and Codex plugin from `plugin/`, whose skill folder is a generated copy of the root
in Markdown only, without Apple's text, the scripts, or `assets/`.

## Running a design review

1. Read `SKILL.md` in full. It defines the reviewer's stance, Apple's eight design principles,
   the five audit lenses, the report format, and the improvement process.
2. Pick files from `SKILL.md`: the always-load set, the "Load by what is on screen" table, and
   the index of every page by Apple's section. `references/hig-lookup.md` adds Apple's
   one-line summary of each page and the list of pages left out; open it to check what a page
   covers when its name is ambiguous.
3. Load the always-load set (`accessibility.md`, `layout.md`, `typography.md`, `color.md`, plus
   `designing-for-ios.md` or `designing-for-macos.md`, plus `references/cross-platform.md` unless
   the app is SwiftUI, UIKit, or AppKit) and 3 to 6 more files for what is on screen. Never load
   the whole directory.
4. Quote the guideline and cite it as `file.md › Heading`. Use the user's framework vocabulary
   (Flutter, React Native, Tauri, Electron, SwiftUI, UIKit, AppKit).
5. Write the report in the `SKILL.md` format: Summary, Critical, Improvements, Craft notes,
   What works, Platform notes. Each finding has a What, a Why with a citation, and a Fix.

## File map

| Path | Role | Edit by hand? |
| --- | --- | --- |
| `SKILL.md` | The skill: stance, principles, lenses, report format, improvement mode | Yes |
| `AGENTS.md` | This file | Yes |
| `README.md` | Installation and overview for people | Yes |
| `.cursorrules` | Entry point for Cursor | Yes |
| `GEMINI.md` | Entry point for Antigravity | Yes |
| `.github/FUNDING.yml` | GitHub Sponsors button configuration | Yes |
| `.github/workflows/checks.yml` | CI: runs the offline checks below on every pull request and push to `main`. `main` merges only when its `checks` job passes | Yes |
| `references/hig-lookup.md` | Generated table of every page with Apple's summary and change date, plus an omitted-pages list | No, re-run the script |
| `references/hig/*.md` | 123 generated pages in Apple's wording | No, re-run the script |
| `references/hig/liquid-glass.md` | Curated Liquid Glass guide; the script never touches it | Yes |
| `references/cross-platform.md` | Apple's vocabulary and conventions for Flutter, React Native, Tauri, and Electron | Yes |
| `references/code-audit.md` | Code patterns to search for (Apple Pay, Liquid Glass, iPhone Duo, touch on a Mac), with citations and replacements | Yes |
| `references/heritage.md` | Classic principles from Apple's archived 1980 to 2014 guidelines, summarized in our own words, mapped to today's | Yes |
| `scripts/pull-hig.mjs`, `scripts/pull-hig.test.mjs` | Pull script, Node 18 or newer, no dependencies, and its tests, which need no network | Yes |
| `references/tokens.md` | Every value with its source class and check date. The web tokens table must match the stylesheet | Yes, then run the checks |
| `references/web-build.md` | Build track for new HTML and CSS screens. Its components table must match the stylesheet; the plugin leaves that section out | Yes, then run the checks |
| `references/pt-br-copy.md` | Portuguese copy: capitalization and labels with their verification status | Yes |
| `assets/apple-style.css`, `assets/exemplo.html` | Web tokens, components, and example screen. The plugin leaves them out, and `references/tokens.md` gives it their colors | Yes, with `references/tokens.md` and `references/web-build.md`, then run the checks |
| `scripts/contrast.mjs`, `scripts/contrast.test.mjs` | Contrast checks and their tests | Yes |
| `scripts/stylesheet.test.mjs` | Tests that the stylesheet's text scales, that its destructive button passes the contrast check, that `assets/exemplo.html` holds the same stylesheet, and that `references/tokens.md` and `references/web-build.md` give its colors and component sizes. A new component needs a row in the table and in the test's `COMPONENTS` | Yes |
| `scripts/check-refs.mjs`, `scripts/check-refs.test.mjs` | Checks that referenced paths exist and citations point to real headings, in the root or in the folder it is given, and its tests | Yes |
| `evals/` | Prompts and rubric for comparing answers with and without the skill | Yes |
| `apple-visual-kit/` | Companion kit: the same standards applied to articles, image posts, covers, subtitles, and chapter cards | Yes |
| `NOTICE.md` | Origin, additions, Apple text notice, and items not verified | Yes |
| `.claude-plugin/marketplace.json`, `plugin/.claude-plugin/plugin.json` | Claude Code marketplace and plugin manifest. The manifest and `README.md` become the Claude plugin directory listing; submit with plugin path `plugin` | Yes |
| `plugin/assets/icon.svg` | Directory listing icon and Codex logo, an SVG that only draws | Yes, then run the tests; the directory takes the listing icon only once, when the plugin is first saved or submitted in its portal |
| `plugin/.codex-plugin/`, `.agents/plugins/marketplace.json` | Codex plugin manifest, whose logo is the Claude icon, and marketplace | Yes |
| `plugin/skills/apple-design/` | The plugins' copy of `SKILL.md` and `references/` in Markdown only: no scripts, no `assets/`, no text marked repository-only, and none of Apple's generated pages or `references/hig-lookup.md` | No, run `node scripts/sync-plugin.mjs` |
| `scripts/sync-plugin.mjs`, `scripts/sync-plugin.test.mjs` | Writes and checks the plugins' copy, and its tests | Yes |

## Refreshing the references

```bash
node scripts/pull-hig.mjs                 # pull from developer.apple.com into references/
node scripts/pull-hig.mjs --cache .cache  # also keep the raw JSON for fast re-runs
```

Options: `--out <dir>`, `--lookup <file>`, `--cache <dir>`, `--concurrency <n>`, `--no-prune`,
`--force-prune`.

What the script does:

- Crawls Apple's six HIG sections and their sub-collections (158 pages as of December 2026).
- Keeps every page that applies to iOS, iPadOS, or macOS, omits Apple-only hardware and services
  listed in `OMITTED_PAGES`, and records every omission with a reason in `hig-lookup.md`.
- Renders Apple's JSON to Markdown faithfully: headings, paragraphs, lists, tables, notes, and
  tabbed content as sub-headings. Images and videos are dropped, except in tables, where check
  marks become glyphs and any other image becomes Apple's description of it. For a color swatch
  that is the RGB value, which the script also writes as hex.
- Relabels platform headings by device class (`Phone (iOS)`, `Tablet (iPadOS)`,
  `Mobile (iOS, iPadOS)`, `Desktop (macOS)`, and combinations), drops sections that apply only
  to tvOS, visionOS, or watchOS (sentences that mention them stay), and rewrites cross-references
  as local links whose anchors match the relabeled headings. Links to headings that were dropped
  or that Apple no longer publishes point at the file instead.
- Keeps each page's change log and turns Apple's "Related" links into a "Related guidelines"
  list.
- Prunes generated files for pages Apple removed. Curated files are never pruned, and a run
  that would prune more than a tenth of the files stops and asks for `--force-prune`.

After running it:

1. Review `git diff --stat` and spot-check a changed file.
2. Refresh `liquid-glass.md` if a page it links to changed. If pages were added or removed,
   update the page counts in `README.md`, `SKILL.md`, and this file, and add or remove the page
   in the "Every page, by Apple's section" table in `SKILL.md`. A new "Designing for" page has
   no platform metadata: if its `Platforms covered` line doesn't name a platform, add its slug
   to `DESIGNING_FOR_COVERAGE` in the script. If Apple changed a color value, copy it into the
   color table in `references/tokens.md`; the tests compare the two.
3. Run `node scripts/sync-plugin.mjs`, then the checks below.
4. Raise `version` (see "Releasing the plugin").

## Releasing the plugin

`version` in `plugin/.claude-plugin/plugin.json` decides when Claude Code users get an update: an
installed copy stays as it is until that string changes, however many commits land, and the
plugin directory asks for a new value with every release. Raise it (semver) in every change that
alters anything under `plugin/`: patch for wording and reference updates,
minor for a new mode or reference file, major for a change to how people install or invoke the
skill.

## Checks before finishing any change

```bash
node --check scripts/pull-hig.mjs
node scripts/pull-hig.mjs --cache .cache && git status --short   # second run must change nothing
grep -rl 'doc://' references/hig                                  # must print nothing
ls references/hig | while read -r f; do sed -n '/^### Every page/,/^## /p' SKILL.md | grep -q "\`$f\`" || echo "not in the page table: $f"; done   # must print nothing
npx skills add . --list                                           # must find the apple-design skill
node scripts/check-refs.mjs                                             # must report no failures
node --test scripts/*.test.mjs                                         # must pass
node scripts/contrast.mjs assets/apple-style.css --tokens references/tokens.md   # must pass
node scripts/sync-plugin.mjs --check                                   # must report a match
claude plugin validate plugin --profile directory --strict             # must pass (needs Claude Code)
claude plugin validate . --strict                                      # the marketplace; must pass
```

CI runs every check above except the pull, `npx skills`, and `claude plugin validate`, which need the network or Claude Code; run those locally. Two checks keep `SKILL.md` in step with `references/hig/`. The page-table check (first in the block above) confirms that every page is in the skill's "Every page, by Apple's section" table. `scripts/check-refs.mjs` confirms that every path the skill names exists and that every `file.md › Heading` citation points to a real heading. `scripts/sync-plugin.mjs --check` keeps the plugins' copy in step with the root. `scripts/sync-plugin.test.mjs` also runs `check-refs.mjs` on the copy, so a file the skill names but the copy lacks fails the tests; the scripts and Apple's pages, which the copy leaves out on purpose, are reported as skipped, and a path inside `assets/` fails. The tests also fail when `plugin/` holds a file type the plugin directory refuses or cannot check, such as a PNG or a font, a file that starts with `#!` or is not UTF-8 text, or more than 500 KiB; when `plugin/.claude-plugin/plugin.json` has a field the directory does not accept from this repository's owner; when the Claude and Codex manifests disagree on the display name or the author, or the display name says neither "Unofficial" nor the author's name; when the icon that `plugin.json` names is not the plugin's one SVG, holds more than drawing, or is not Codex's logo too; when a file in `plugin/` holds a code block, a web address, a command, or another kind of text the directory takes out, a link to a file the plugin doesn't ship, or a dotted name outside code formatting that isn't the name of one of its files; and when a `node`, `python`, or shell command line in a code block or code span names a file the plugin ships. Bare folder names such as `evals/` are not checked.

## Conventions

- Keep `SKILL.md` under about 450 lines; Anthropic's skill guidance caps the body at 500. It loads
  in full every time the skill triggers, and it names every guideline page so that no reference
  sits more than one level away from it.
- Apple's text in `references/hig/` is quoted, not paraphrased. Cross-platform translation lives
  in `references/cross-platform.md`, `SKILL.md`, and `liquid-glass.md`, and code patterns in
  `references/code-audit.md`, not in the pulled files.
- `references/heritage.md` is the opposite: it summarizes the archived editions in our own words
  and never reproduces them. Don't add the archived PDFs or long excerpts to the repository, and
  keep its "Superseded advice" table in step when a current page replaces an old rule.
- Don't add pages to `references/hig/` by hand. Change `OMITTED_PAGES` or the platform rule in
  the script instead.
- A hand-written file in `references/hig/` must be registered in `CURATED_FILES` and must not
  start with the generated header (a `> Source: <...>` line followed by `> Section:`). Open it
  with `> Curated guide` as `liquid-glass.md` does, so prune can never mistake it for output.
- `plugin/` holds only Markdown, text, JSON, YAML, and one SVG, its icon: the Claude plugin directory
  accepts scripts and other code only from Verified organizations, and this repository's owner is not one.
  So `plugin/skills/apple-design/` leaves out `scripts/` and `assets/`, and the sync refuses any
  other file that is not Markdown, text, JSON, or YAML in UTF-8. It also leaves out Apple's text (every page in `references/hig/` that opens
  with the generated header, and `references/hig-lookup.md`), which the plugin does without:
  there the skill names Apple's pages and paraphrases them. It holds real files, never symlinks: the directory
  refuses symlinks and Codex drops them on install. Edit the root, then run
  `node scripts/sync-plugin.mjs`.
- Keep code blocks out of every file in `plugin/`, fenced or indented. Once a plugin is live, the
  directory refuses each update that changes its text while any file, changed or not, holds a code
  block or anything else the text check below matches ("Text changed in a plugin with commands"), so
  one block stops all later releases. It refused 1.3.0 for four blocks and `cross-platform.md`,
  although it had approved that file on appeal in 1.2.2 and the update left it as it was. Write such
  text as prose, a list, or a table. Don't move code into another form to get past the check: leave
  it out of the plugin, and say in words what it does.
- The directory treats manifest fields the same way: it refused `network` in
  `plugin/.claude-plugin/plugin.json`. Add a field there only once the directory accepts it from
  this repository's owner; the tests list the fields it accepts.
- Keep the maker in the display name, as in `Apple Design by lifefarmer`: the directory flags a
  plugin named after Apple unless its display name adds "Unofficial" or who makes it, and the
  plugin's `name` can't be the brand alone. The maker named there is the author in both manifests
  (and Codex's `developerName`); keep the Claude and Codex values the same.
- Keep bitmap images such as PNG and JPEG, and fonts, out of `plugin/`: the directory's automated
  review can't check them and refuses a version that has one, the listing icon included. So the icon
  is an SVG, `plugin/assets/icon.svg`, which `plugin.json` names and Codex uses as its logo. From
  this repository's owner the directory takes an SVG that only draws: shapes, text, gradients, and
  filters, with no script, `<style>` element, animation, link, embedded image, document type, or
  data a drawing program adds. So write it by hand, and keep comments out of it too. Keep pictures
  and fonts out of the root `references/` as well, which the sync copies.
- Keep commands and web addresses out of every file in `plugin/`: the directory's check takes out
  install steps, shell and download commands, package manager names, variables such as `$TOKEN`,
  names of settings and agent files, character codes, and web addresses, bare domains included. It
  matches words, and it names only some of the files it flags. Addresses can stay in the README and
  in the link fields of `plugin/.claude-plugin/plugin.json`, so the Codex manifest has none. The
  directory's policy also lets a plugin fetch only from addresses its publisher controls, so the
  skill doesn't send the plugin to Apple's site. The check also reads a name that ends in `.md` as
  an address, so the sync writes a page the copy leaves out as `buttons`, not `buttons.md`. It flags
  code that looks like an address too, such as `window.top`: a dotted name whose last part is a real
  top-level domain, in code formatting as well. Other publishers were refused for `owner.id` and
  `Select.Group`. Write "`id` of the owner" instead, and keep any other dotted name, such as
  `MediaQuery.sizeOf`, in code formatting, where the check has let it pass. Reword such text, or put
  it between the repository-only markers.
- Read a finding's list of files as evidence. In the lists seen so far, files are sorted by kind, with
  code blocks last, then by path, and the list stops at five. So a list of fewer than five is complete,
  and when a list of five reaches the code blocks, a file it doesn't name has no match of another
  kind. What such a file held then is safe to ship.
- Keep the "Components" section of `references/web-build.md` between the repository-only markers, and
  leave the rest of the file as it is, formulas included: apart from a few small edits, that is the
  text that passed in 1.3.0. The directory refused the file in 1.3.1, which added the section and
  changed a few other lines, and the same finding came back after two rounds of rewording. What it
  matches is unknown: the section holds no address, command, or link. To ship the section again, put
  it in a file of its own once a version without it is live, so that a refusal names that file.
- Write `SKILL.md` and `references/` so they work without `scripts/` and `assets/`. Put text that only
  a repository install can use, such as a command that runs a script, between a
  `<!-- repository-only -->` line and a `<!-- /repository-only -->` line: the copy leaves it out,
  so no command in the plugin names a file the plugin ships. Next to it, say what to do without
  the script, as `web-build.md › Verify` does. When the skill starts naming a file outside
  `references/`, add it to `MIRRORED` in `scripts/sync-plugin.mjs`, unless it is a script or an asset.
- Commit generated changes separately from hand-written changes.
- Do not commit `.cache/`, `.omc/`, or other local state.