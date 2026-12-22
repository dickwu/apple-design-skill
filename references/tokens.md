# Tokens

Every value this skill gives you, with where it comes from. Check this file before you state a number.

## Source classes

| Class | Meaning | What to do |
| --- | --- | --- |
| **Apple text** | Stated in a page under `references/hig/`. Cite it by page and heading, as in `buttons.md › Style`. | Treat it as the rule. |
| **Computed** | Calculated from the values in this file with the steps in `web-build.md › Verify`. | Recompute after any change. |
| **Skill suggestion** | Chosen by this skill. Apple gives no number. | Label it as a suggestion when you use it. |
| **Not verifiable here** | The pages in this repository don't give the value. | Check Apple Design Resources before you ship. |

Checked on 2026-12-22 against the HIG pages generated on 2026-12-22.

## Type scale (iOS and iPadOS, default size)

Apple text: `typography.md › Specifications › iOS, iPadOS Dynamic Type sizes › Large (default)`. The same page has xSmall through xxxLarge and AX1 through AX5. Test layouts at the smallest and largest sizes.

| Style | Weight | Size (pt) | Leading (pt) | Emphasized weight | CSS (rem, root 16 px) |
| --- | --- | --- | --- | --- | --- |
| Large Title | Regular | 34 | 41 | Bold | 2.125rem |
| Title 1 | Regular | 28 | 34 | Bold | 1.75rem |
| Title 2 | Regular | 22 | 28 | Bold | 1.375rem |
| Title 3 | Regular | 20 | 25 | Semibold | 1.25rem |
| Headline | Semibold | 17 | 22 | Semibold | 1.0625rem |
| Body | Regular | 17 | 22 | Semibold | 1.0625rem |
| Callout | Regular | 16 | 21 | Semibold | 1rem |
| Subhead | Regular | 15 | 20 | Semibold | 0.9375rem |
| Footnote | Regular | 13 | 18 | Semibold | 0.8125rem |
| Caption 1 | Regular | 12 | 16 | Semibold | 0.75rem |
| Caption 2 | Regular | 11 | 13 | Semibold | 0.6875rem |

Rules:

- Keep the point values when you adapt a design. Change only the conversion: 1 pt = 1 CSS px at the default size, and rem = px / 16. Convert the leading too: a line height in px stays the same when the reader enlarges the text, and the lines overlap.
- Apple text, `typography.md › Ensuring legibility`: the default size is 17 pt for iOS and iPadOS, with a minimum of 11 pt. For macOS the default is 13 pt, with a minimum of 10 pt.
- Apple text, same heading: avoid Ultralight, Thin, and Light weights for small text.
- Apple text, `typography.md › Using system fonts`: do not embed system fonts in your app or game. On the web, use the system font stack instead: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.
- Skill suggestion, letter spacing on the web: -0.02em for Large Title and Title 1, -0.015em for Title 2, -0.01em for Title 3, 0.01em for Caption 1, 0.02em for Caption 2, and none for the rest.

## Contrast, hit regions, and control sizes

| Value | Source | Class |
| --- | --- | --- |
| Text up to 17 pt: 4.5:1 | `accessibility.md › Vision` | Apple text |
| Text 18 pt or larger, and bold text: 3:1 | `accessibility.md › Vision` | Apple text |
| All text: 4.5:1 (this skill's rule) | This file | Skill suggestion, stricter than Apple's floor for large and bold text |
| Small custom text: aim for 7:1 | `dark-mode.md › Dark Mode colors` | Apple text |
| iOS and iPadOS: 44×44 pt default, 28×28 pt minimum | `accessibility.md › Mobility` | Apple text |
| iOS hit region: 44×44 pt | `buttons.md › Best practices` | Apple text |
| macOS: 28×28 pt default, 20×20 pt minimum | `accessibility.md › Mobility` | Apple text |
| visionOS: 60×60 pt default, 28×28 pt minimum; tvOS: 66×66 pt and 56×56 pt; watchOS: 44×44 pt and 28×28 pt | Apple's full Accessibility page, not in this repository (`accessibility.md` covers iOS, iPadOS, and macOS only) | Not verifiable here |

## Color

| Value | Source | Class |
| --- | --- | --- |
| Semantic names such as `label` and `separator` | `color.md › Platform considerations` | Apple text (names) |
| RGB values for system colors, in light, dark, and increased contrast | `color.md › Specifications › System colors` | Apple text (descriptions of the color swatches) |
| RGB values for `systemGray` to `systemGray6` | `color.md › Specifications › iOS, iPadOS system gray colors` | Apple text (descriptions of the color swatches) |
| Values for semantic colors such as `label` and `separator` | Apple's page names them without values | Not verifiable here |

Apple's values from those two sections, as hex:

| Color | Light | Dark | Increased contrast (light) | Increased contrast (dark) |
| --- | --- | --- | --- | --- |
| `red` | `#ff383c` | `#ff4245` | `#e9152d` | `#ff6165` |
| `orange` | `#ff8d28` | `#ff9230` | `#c55300` | `#ffa056` |
| `yellow` | `#ffcc00` | `#ffd600` | `#a16a00` | `#fedf43` |
| `green` | `#34c759` | `#30d158` | `#008932` | `#4ad968` |
| `mint` | `#00c8b3` | `#00dac3` | `#008575` | `#54dfcb` |
| `teal` | `#00c3d0` | `#00d2e0` | `#008198` | `#3bddec` |
| `cyan` | `#00c0e8` | `#3cd3fe` | `#007eae` | `#6dd9ff` |
| `blue` | `#0088ff` | `#0091ff` | `#1e6ef4` | `#5cb8ff` |
| `indigo` | `#6155f5` | `#6d7cff` | `#564ade` | `#a7aaff` |
| `purple` | `#cb30e0` | `#db34f2` | `#b02fc2` | `#ea8dff` |
| `pink` | `#ff2d55` | `#ff375f` | `#e7124d` | `#ff8ac4` |
| `brown` | `#ac7f5e` | `#b78a66` | `#956d51` | `#dba679` |
| `systemGray` | `#8e8e93` | `#8e8e93` | `#6c6c70` | `#aeaeb2` |
| `systemGray2` | `#aeaeb2` | `#636366` | `#8e8e93` | `#7c7c80` |
| `systemGray3` | `#c7c7cc` | `#48484a` | `#aeaeb2` | `#545456` |
| `systemGray4` | `#d1d1d6` | `#3a3a3c` | `#bcbcc0` | `#444446` |
| `systemGray5` | `#e5e5ea` | `#2c2c2e` | `#d8d8dc` | `#363638` |
| `systemGray6` | `#f2f2f7` | `#1c1c1e` | `#ebebf0` | `#242426` |

The palette under "Web tokens" uses the semantic names above with values chosen by this skill, and its table gives the source of each. Apple changed the system colors in June 2025, and `--accent`, `--red`, and `--orange` keep the earlier values: `--accent` is `#007aff` and `#0a84ff`, while Apple's blue is now `#0088ff` and `#0091ff`. For a native app, use the semantic color and let the system supply the value.

## Liquid Glass and materials

| Value | Source | Class |
| --- | --- | --- |
| Liquid Glass forms a functional layer for controls and navigation, not for content | `materials.md › Liquid Glass` | Apple text |
| Clear Liquid Glass over bright content: a dark dimming layer at 35% opacity | `materials.md › Liquid Glass` | Apple text |
| Standard materials for the content layer: ultra-thin, thin, regular (default), thick | `materials.md › Platform considerations` | Apple text |
| Concentric margins between rounded shapes and the container edge | `live-activities.md › Creating Live Activity layouts` | Apple text, stated for Live Activities; applying it to web radii is a skill suggestion |

## Web tokens

Every color the web build track uses, in light (Claro) and dark (Escuro) mode. Define them as CSS custom properties with these names.

<!-- repository-only -->
In the repository, `assets/apple-style.css` defines them. `scripts/contrast.mjs --tokens` fails if a value here differs from it, and the tests fail if a color is missing here.
<!-- /repository-only -->

| Token | Claro | Escuro | Source class | Checked | Note |
| --- | --- | --- | --- | --- | --- |
| `--accent` | `#007aff` | `#0a84ff` | Skill suggestion | 2026-12-04 | Focus ring and icon accents. Not used for body text. |
| `--accent-fill` | `#0071ec` | `#0974df` | Computed | 2026-12-04 | Background of the prominent button; white text reaches 4.5:1 or more. |
| `--accent-text` | `#0062ce` | `#3f9eff` | Computed | 2026-12-04 | Blue text on tinted and cell backgrounds; 4.5:1 or more. |
| `--red-fill` | `#de332a` | `#d83b31` | Computed | 2026-12-22 | Background of the destructive button; white text reaches 4.5:1 or more. |
| `--label` | `#000000` | `#ffffff` | Not verifiable here | 2026-12-04 | Apple semantic name (`label`); Apple's page names it without a value. |
| `--red` | `#ff3b30` | `#ff453a` | Skill suggestion | 2026-12-22 | Apple's red before June 2025, for icons. Behind white text use `--red-fill`. |
| `--orange` | `#ff9500` | `#ff9f0a` | Skill suggestion | 2026-12-22 | Apple's orange before June 2025, for icons. |
| `--green` | `#34c759` | `#30d158` | Apple text | 2026-12-22 | Apple's `green`, in the table above. A switch that is on. |
| `--gray` | `#8e8e93` | `#8e8e93` | Apple text | 2026-12-22 | Apple's `systemGray`, in the table above. |
| `--label-2` | `rgba(60, 60, 67, 0.73)` | `rgba(235, 235, 245, 0.6)` | Computed | 2026-12-04 | Secondary text; 4.5:1 or more on cell and grouped backgrounds. Light value raised from 60% to 73% for this. |
| `--placeholder` | `rgba(60, 60, 67, 0.76)` | `rgba(235, 235, 245, 0.6)` | Computed | 2026-12-04 | Field hint text; 4.5:1 or more on the field. Light value raised from 30% to 76%. |
| `--label-3` | `rgba(60, 60, 67, 0.3)` | `rgba(235, 235, 245, 0.3)` | Not verifiable here | 2026-12-22 | Apple semantic name (`tertiaryLabel`). Chevrons and other decoration, never text: it stays under 4.5:1. |
| `--label-4` | `rgba(60, 60, 67, 0.18)` | `rgba(235, 235, 245, 0.16)` | Not verifiable here | 2026-12-22 | Apple semantic name (`quaternaryLabel`). The grabber on a sheet. |
| `--separator` | `rgba(60, 60, 67, 0.29)` | `rgba(84, 84, 88, 0.6)` | Not verifiable here | 2026-12-22 | Apple semantic name (`separator`). Lines between rows. |
| `--bg` | `#ffffff` | `#000000` | Not verifiable here | 2026-12-22 | Apple semantic name (`systemBackground`). A page without grouped lists. |
| `--bg-2` | `#f2f2f7` | `#1c1c1e` | Not verifiable here | 2026-12-22 | Apple semantic name (`secondarySystemBackground`). |
| `--bg-cell` | `#ffffff` | `#1c1c1e` | Not verifiable here | 2026-12-04 | Apple semantic name (`secondarySystemGroupedBackground`). |
| `--bg-grouped` | `#f2f2f7` | `#000000` | Not verifiable here | 2026-12-04 | Apple semantic name (`systemGroupedBackground`). |
| `--bg-elevated` | `#f2f2f7` | `#1c1c1e` | Skill suggestion | 2026-12-22 | Solid fill that replaces glass when people reduce transparency. |
| `--fill` | `rgba(120, 120, 128, 0.2)` | `rgba(120, 120, 128, 0.36)` | Skill suggestion | 2026-12-22 | A stronger neutral fill than `--fill-2`. |
| `--fill-2` | `rgba(120, 120, 128, 0.12)` | `rgba(120, 120, 128, 0.24)` | Skill suggestion | 2026-12-04 | Tinted control fill and field fill. |
| `--segment-track` | `rgba(118, 118, 128, 0.12)` | `rgba(118, 118, 128, 0.24)` | Skill suggestion | 2026-12-22 | Track of a segmented control. |
| `--segment-selected` | `#ffffff` | `#636366` | Skill suggestion | 2026-12-22 | The selected segment. |
| `--switch-off` | `#e9e9eb` | `#39393d` | Skill suggestion | 2026-12-22 | A switch that is off. |
| `--glass-bg` | `rgba(255, 255, 255, 0.55)` | `rgba(30, 30, 32, 0.55)` | Skill suggestion | 2026-12-22 | Fill of a glass surface. |
| `--glass-border` | `rgba(255, 255, 255, 0.6)` | `rgba(255, 255, 255, 0.12)` | Skill suggestion | 2026-12-22 | Hairline border of a glass surface. |
| `--glass-highlight` | `rgba(255, 255, 255, 0.7)` | `rgba(255, 255, 255, 0.12)` | Skill suggestion | 2026-12-22 | Highlight along the top edge of a glass surface. |

Changes on 2026-12-04: light `--label-2` raised to 73%, light `--placeholder` raised to 76%, and `--accent-fill` and `--accent-text` added so that white text on blue and blue text on light backgrounds reach 4.5:1. White text on `--accent` (`#007aff`) gives only 4.02:1.

Change on 2026-12-22: `--red-fill` added for the destructive button. White text on `--red` gives only 3.55:1 in light mode (`#ff3b30`) and 3.41:1 in dark mode (`#ff453a`).

## Spacing, radii, and motion

| Value | Class | Note |
| --- | --- | --- |
| Spacing scale: 4, 8, 12, 16, 20, 24, 32 px | Skill suggestion | Apple gives no spacing scale. Counts of "5 pt", "12 pt", "16 pt", and "20 pt" in the pages measure type sizes and strokes too, so they are not evidence for a scale. |
| Radii: 10, 14, 22 px, and fully round for pills | Skill suggestion | The concentric rule is Apple text (see above). |
| Container margins: 16 to 20 px | Skill suggestion | Confirm on Apple Design Resources before treating as Apple's values. |
| Sidebar layout from 900 px wide | Skill suggestion | Apple adapts by size class, not by pixel width: `layout.md › Adaptability › Size classes`. |
| Motion: 0.3 to 0.4 s, `cubic-bezier(0.32, 0.72, 0, 1)` | Skill suggestion | Reduce motion must still work (`prefers-reduced-motion`). |