# Apple Design Skill

An AI design reviewer grounded in Apple's Human Interface Guidelines, packaged as an agent skill.
It audits and improves mobile and desktop UI, including layouts for the two-display iPhone Duo,
against 123 HIG pages pulled straight from developer.apple.com, translates Apple's vocabulary for
**Flutter**, **React Native**, **Tauri**, **Electron**, **SwiftUI**, **UIKit**, and **AppKit**, and
adds a design-craft lens so the result feels at home on the platform without looking like a
template. It is an independent project, not affiliated with or endorsed by Apple.

It also includes a web build track, a token table with sources, Brazilian Portuguese copy notes,
and, in the repository, a contrast checker and evaluation prompts. See [NOTICE.md](NOTICE.md) for where these came
from, the note on Apple's guideline text, and the items that are not verified here.

The repository also carries a companion kit, [`apple-visual-kit`](apple-visual-kit/SKILL.md), which
distils the same standards for editorial media: long-form articles, image posts, article and video
covers, subtitles, and chapter cards.

## Install

### With the skills CLI

```bash
npx skills add dickwu/apple-design-skill
```

This works for Claude Code, Codex, Cursor, Antigravity, OpenCode, Windsurf, and every other agent the
[skills CLI](https://skills.sh) supports. Useful variations:

```bash
npx skills add dickwu/apple-design-skill -a claude-code   # install for one agent only
npx skills add dickwu/apple-design-skill -g               # user-wide instead of this project
npx skills add dickwu/apple-design-skill --list           # show what would be installed
npx skills update apple-design                            # pull the latest version later
```

### From the agent skills marketplace

Primary entry: [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json).
Add the marketplace, then install `apple-design@apple-design-skill`. The plugin holds only
Markdown, JSON, and an SVG icon: no scripts, no ready-made stylesheet, and none of Apple's guideline
text. It reviews from the curated references and from what the model knows of the guidelines, so it
names Apple's pages and paraphrases them instead of quoting (see "What it runs, sends, and fetches").
Install with the skills CLI or by hand to keep every page, the scripts, and the stylesheet on disk,
and to get Apple's own wording.

```bash
# Codex
codex plugin marketplace add dickwu/apple-design-skill
codex plugin add apple-design@apple-design-skill

# Claude Code
claude plugin marketplace add dickwu/apple-design-skill
claude plugin install apple-design@apple-design-skill
```

### Claude Code, by hand

Claude Code reads skills from `.claude/skills/` in a project or `~/.claude/skills/` for the user:

```bash
git clone https://github.com/dickwu/apple-design-skill.git ~/.claude/skills/apple-design
```

The skill triggers on design-review requests and is also available as `/apple-design`.

### Cursor

Install with `npx skills add dickwu/apple-design-skill -a cursor`, or clone the repository into
your project and keep its `.cursorrules` next to your own rules. Then ask Cursor:
*"Review this screen against Apple's HIG"*.

### Codex

Install with `npx skills add dickwu/apple-design-skill -a codex`, or add the repository as a
submodule and point `AGENTS.md` at it:

```bash
git submodule add https://github.com/dickwu/apple-design-skill.git .design-rules
```

```markdown
## Design reviews

Follow `.design-rules/SKILL.md`, which names every guideline file, and load the relevant
`.design-rules/references/hig/*.md` files before giving design feedback.
```

### Antigravity

Install with `npx skills add dickwu/apple-design-skill -a antigravity`, or clone the repository into
`.agents/skills/apple-design` in your project or global `~/.gemini/antigravity/` configuration:

```bash
git clone https://github.com/dickwu/apple-design-skill.git .agents/skills/apple-design
```

You can also keep its `GEMINI.md` next to your own project rules to activate Apple HIG design
reviews automatically in your Antigravity workspace.

### Other agents

Add the same lines to your rules file (`.windsurfrules`, `.ai-rules`, or similar): follow
`SKILL.md`, which names every guideline file, and load the relevant `references/hig/*.md`
files before giving feedback.

## Use it

Ask your agent things like:

- *"Review my Flutter app's home screen against Apple's guidelines"*
- *"Audit this Tauri app for accessibility"*
- *"Does this settings screen follow macOS conventions?"*
- *"Is my Flutter app ready for iPhone Duo's two displays?"*
- *"Will my Mac app work on a Mac with a touch display?"*
- *"This looks generic. Give it a point of view without breaking iOS patterns"*
- *"How do I do Liquid Glass in React Native?"*
- *"Check this app icon"*
- *"Audit this repo for anything App Review would reject in our Apple Pay checkout"*
- *"Is this onboarding flow asking for permissions the right way?"*
- *"Give this utility a classic Mac OS look without breaking accessibility"*

## What a review covers

The reviewer reads the relevant guideline files before it writes a word, then works through:

1. **Apple's eight design principles** (reintroduced June 2026): purpose, agency, responsibility,
   familiarity, flexibility, simplicity, craft, delight.
2. **Accessibility**, blocking: text scaling, contrast ratios, control sizes, screen readers,
   keyboard access, motion and transparency settings, with the actual numbers.
3. **Platform conventions**: tab bars, toolbars, sheets, search, and safe areas on mobile; the
   menu bar, windows, sidebars, shortcuts, and settings on desktop; light and dark everywhere.
4. **Visual design and craft**: color, type, layout, icons, materials, motion, and then whether
   the design has a point of view or is one of the three looks that dominate generated UI.
5. **Interaction**: loading, feedback, alerts, modality, destructive actions, undo, data entry.
6. **Content and writing**: labels that say what happens, platform-correct capitalization,
   errors and empty states that direct people.

Every finding has a What, a Why that cites the guideline file and heading, and a Fix written in
your framework. Specialized modes cover app icons, accessibility audits, dark mode, Liquid Glass,
navigation structure, iPhone Duo, touch on a Mac, Apple Pay, code audits, onboarding and
permissions, forms, generative AI, widgets and Live Activities, and single components.

**iPhone Duo mode** walks the outer display, the inner display, a partial fold, and Split View
against Apple's iPhone Duo guidance: layouts built from size classes instead of fixed widths, the
same functions on both displays, toolbars and tab bars left in the system's default placement,
and content kept clear of the cameras and the fold. It also flags bars and dialogs drawn by
Flutter or in JavaScript, which miss the system's automatic adaptations unless the framework or
your code provides them.

**Touch on a Mac mode** follows the guidance Apple added in October 2026 for Macs with a touch
display and for iPad with Sidecar. It finds controls that only appear on hover, pointer actions with
no touch equivalent, and features only touch reaches. It asks for larger tap targets, not
permanently larger controls or a looser layout, as Apple does.

**Code audit mode** reads source instead of screenshots. It searches for Apple Pay buttons and
marks that Apple didn't draw (the cause of App Store Review Guideline 4.9 rejections), including
on web checkouts the app opens; Liquid Glass applied to content, stacked, or over-tinted; code
that keeps an app from adapting to iPhone Duo, such as fixed widths, custom bars, and overlays
that ignore the fold; and mouse handling that limits touch on a Mac, such as tracking loops. Each
match is cited with `path:line` and the guideline it breaks.

**Design heritage** draws on Apple's archived guidelines from the 1987 Apple Desktop Interface to
the 2014 iOS 7 and OS X editions, summarized in `references/heritage.md`. It traces each of
today's principles back to its older statement and test (the four consistency questions, the
list of acceptable modes, "frequent alerts mean a design problem"), lists the advice Apple has
since replaced so a review never cites it as current, and keeps retro designs (classic Mac OS,
Platinum, Aqua, early iOS) on today's accessibility floor.

**Improvement mode** goes further: it grounds the design in the product, plans a token system
(palette, type roles, layout wireframe, one signature element, motion), critiques that plan
against generic defaults before proposing it, and sequences the fixes from accessibility to
polish.

## What's inside

```text
apple-design-skill/
├── SKILL.md                     # The skill: stance, page index, principles, lenses, report format, improvement mode
├── AGENTS.md                    # Operating manual for agents and contributors
├── NOTICE.md                    # Origin of the web build track, Apple text notice, items not verified
├── .cursorrules                 # Cursor entry point
├── GEMINI.md                    # Antigravity entry point
├── .claude-plugin/              # Claude Code marketplace
├── plugin/                      # Claude Code and Codex plugin: manifests, listing icon, the skill in Markdown only
├── assets/                      # Web stylesheet and example screen for build mode
├── evals/                       # Evaluation prompts and runner, for maintainers
├── apple-visual-kit/            # Companion kit: the standards applied to articles, image posts, covers, subtitles
│   ├── SKILL.md
│   └── references/              # Color, typography, layout and motion, copy, media applications, web tokens
├── scripts/
│   ├── contrast.mjs             # Checks text contrast and the token table
│   ├── check-refs.mjs           # Checks the skill's paths and citations
│   ├── pull-hig.mjs             # Re-pulls the guidelines from developer.apple.com
│   └── sync-plugin.mjs          # Copies the skill into plugin/ as Markdown, without Apple's text
└── references/
    ├── hig-lookup.md            # Generated index with Apple's summaries, change dates, and omitted pages
    ├── cross-platform.md        # Apple's names in Flutter, React Native, Tauri, Electron terms
    ├── code-audit.md            # Code patterns for Apple Pay, Liquid Glass, iPhone Duo, and touch on a Mac
    ├── heritage.md              # Apple's classic principles from the 1980 to 2014 editions
    ├── tokens.md                # Every value the skill gives, with its source and check date
    ├── web-build.md             # Build track for new HTML and CSS screens
    ├── pt-br-copy.md            # Brazilian Portuguese interface copy
    └── hig/                     # 123 generated pages + 1 curated guide
        ├── design-principles.md
        ├── designing-for-iphone-duo.md
        ├── accessibility.md
        ├── buttons.md
        ├── tab-bars.md
        ├── liquid-glass.md      # Curated: rules, review checklist, cross-platform translation
        └── ...
```

| Section | Files | Includes |
| --- | --- | --- |
| Getting started | 6 | Design principles; designing for iOS, iPadOS, macOS, iPhone Duo, and games |
| Foundations | 16 | Accessibility, color, typography, layout, materials, dark mode, icons, SF Symbols, images, motion, branding, privacy, inclusion, right to left, writing, app icons |
| Patterns | 24 | Onboarding, launching, loading, feedback, modality, searching, settings, notifications, accounts, data entry, undo, sharing, files, charts, audio, video, haptics, printing, multitasking, full screen, help, drag and drop, ratings, live viewing |
| Components | 57 | Buttons, menus, the menu bar, toolbars, tab bars, sidebars, split views, sheets, alerts, action sheets, popovers, panels, windows, lists and tables, collections, text fields, pickers, toggles, sliders, steppers, segmented controls, search fields, progress indicators, gauges, labels, charts, widgets, notifications, Live Activities, controls, status bars, and more |
| Inputs | 7 | Gestures, keyboards, pointing devices, focus and selection, game controls, Apple Pencil, gyroscope and accelerometer |
| Technologies | 13 | Apple Pay, Apple In-App Purchase, Sign in with Apple, Siri, Maps, augmented reality, machine learning, generative AI, iCloud, AirPlay, NFC, App Clips, VoiceOver |
| Curated | 1 | Liquid Glass |

Each generated page keeps Apple's wording, headings, tables, notes, and change log, links to its
source, relabels platform headings by device class (phone, tablet, mobile, desktop), and omits
the sections that apply only to tvOS, visionOS, or watchOS. The 35 pages Apple publishes for other platforms or Apple-only
services are listed, with the reason, at the end of `references/hig-lookup.md`.

## What it runs, sends, and fetches

The skill is Markdown that your agent reads, `SKILL.md` and the files under `references/`, plus a
stylesheet and an example page under `assets/` for building web screens. It adds no hooks,
commands, or MCP servers, collects nothing, and sends none of your data anywhere.

The plugin ships no code. It holds only Markdown, JSON, and an SVG icon, and it leaves out Apple's
guideline pages, the stylesheet, and the example page. A table in `references/tokens.md` gives the
stylesheet's colors; the size of each component is in the repository's `references/web-build.md`
only. The plugin makes no network requests: a review works from the curated references and from
what the model knows of the guidelines, naming Apple's pages and paraphrasing them instead of
quoting.
In build mode, an agent that can run code may write a short contrast calculation of its own.

An install with the skills CLI or by hand has every page on disk, plus three Node scripts. They
need no packages, and an agent runs one only when a task calls for it:

| Script | When it runs | What it touches |
| --- | --- | --- |
| `scripts/contrast.mjs` | Build mode, before a new web screen is delivered | Reads the stylesheet it is given and `references/tokens.md`. Writes nothing, no network |
| `scripts/check-refs.mjs` | When someone checks the skill's own paths and citations | Reads the skill's files. Writes nothing, no network |
| `scripts/pull-hig.mjs` | When a maintainer refreshes the guidelines | Fetches Apple's public guideline pages from developer.apple.com (about 170 requests), writes `references/hig/` and `references/hig-lookup.md`, and removes pages Apple retired. With `--cache`, also keeps the raw JSON |

The rest are maintainer tools that stay in the repository and are not part of the plugin.
`scripts/sync-plugin.mjs` writes the plugin's copy of the skill into `plugin/skills/apple-design/`,
and the `*.test.mjs` files test the scripts; neither uses the network. `evals/run_evals.py` sends the evaluation prompts, the `SKILL.md` and files of each skill
version it compares, and the answers with their grading criteria to the Anthropic API, using the
maintainer's own Anthropic API key, and writes its results under `evals/results/`.

## Keeping the references current

Apple revises the HIG several times a year. To pull the latest version:

```bash
node scripts/pull-hig.mjs
```

Node 18 or newer, no dependencies, about 170 requests. The script crawls Apple's section index,
renders each page from the same JSON Apple's site uses, writes `references/hig/*.md` and
`references/hig-lookup.md`, and removes pages Apple has retired. Pass `--cache <dir>` to keep the
raw JSON for instant re-runs, and `--no-prune` to keep files the crawl no longer finds. Running the
script twice produces identical output, so a clean `git status` after a second run is the test.
Then run `node scripts/sync-plugin.mjs` so the plugin's copy of the skill matches, and raise
`version` in `plugin/.claude-plugin/plugin.json` so installed copies update.

`AGENTS.md` lists the checks to run before committing a refresh.

## Sponsor

If this skill saves you review time, you can support its upkeep through
[GitHub Sponsors](https://github.com/sponsors/dickwu). One-time and monthly tiers are available,
and the Sponsor button at the top of the repository leads to the same page.

## Origin and license

The skill, the curated guides, the cross-platform notes, and the pull script are released under
the [MIT License](LICENSE).

The guideline text in `references/hig/` belongs to Apple Inc. and is reproduced from the public
[Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
for AI-assisted design review, with a source link at the top of every file. This project is not
affiliated with or endorsed by Apple. The MIT License does not apply to that text.