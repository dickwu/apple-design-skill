# Web build track

Use this file when the user asks you to create a screen, page, or app UI for the web that should look and behave like Apple's platforms. Review requests follow `SKILL.md`. Build requests follow this file.

## Scope

- Output: HTML, CSS, and small JavaScript for the web.
- Look: like iOS on narrow layouts, like macOS on wide ones. Say which one you chose.
- Native code (SwiftUI, UIKit, AppKit) and framework code (Flutter, React Native, Tauri, Electron) are out of scope for building here. For those, take the values from `references/tokens.md` and the names from `references/cross-platform.md`.

## Steps

1. **Scope the screen.** Who uses it, what job it does, and whether it must work in light and dark mode. Ask one question only if the job is unclear; otherwise state your assumption and build.
2. **Load the references you need.** Always read `tokens.md`. Then load the component pages for what the screen contains, for example:
   - Navigation: `tab-bars.md`, `sidebars.md`, `toolbars.md`
   - Actions and choices: `buttons.md`, `segmented-controls.md`, `toggles.md`, `pop-up-buttons.md`
   - Content: `lists-and-tables.md`, `text-fields.md`, `sheets.md`
   - Layout and adaptation: `layout.md`
   - Text and accessibility: `typography.md`, `accessibility.md`, `writing.md`
   - If the UI is in Brazilian Portuguese, also `references/pt-br-copy.md`.
3. **Plan the tokens.** Define the colors in `tokens.md` as CSS custom properties, and take type sizes, spacing, and radii from the same file. Keep the semantic names (`--label`, `--bg-grouped`) so the design still reads as Apple's system. Change the accent only if the product needs its own brand color, and then run the contrast check again.
4. **Build two layers.** The content layer uses standard backgrounds and standard materials. Navigation and controls float above it, and only they may use Liquid Glass (`materials.md › Liquid Glass`).
5. **Use system patterns before custom ones.** On narrow layouts, a bottom tab bar. On wide layouts, a sidebar on the left and a toolbar at the top. Grouped lists for settings. One or two prominent buttons per view. A segmented control for a choice between two to five equal options. Draw them to the sizes and colors in "Components" below.
6. **Adapt by layout, not by device.** Switch between narrow and wide layouts by the width of the viewport or container. This skill switches at 900 px; that number is a suggestion (see `tokens.md`). Respect safe areas, and let text and its line height scale with `rem`.
7. **Keep motion short.** Sheets and transitions take 0.3 to 0.4 s. Everything must still work with reduced motion turned on.
8. **Check before you deliver.** Run the checks in "Verify" below.
9. **Deliver.** See "Delivery" below.

<!-- repository-only -->
In a repository install, `assets/apple-style.css` already holds the tokens and components below. Start from it and keep its names. When the screen is similar to the tab bar, list, and segmented control in `assets/exemplo.html`, start from that page: it is self-contained.
<!-- /repository-only -->

## Components

Sizes are in px at the default text size. Write text sizes and line heights in `rem`, so they grow with the reader's setting. The 44 px minimum hit area (`buttons.md › Best practices`) and the text sizes (`typography.md › Specifications`) come from Apple. The other numbers are this skill's suggestions.

| Component | Size and shape | Color and text | State and behavior |
| --- | --- | --- | --- |
| Page | No body margin. Borders and padding count toward an element's size | `--label` on `--bg-grouped`, 17 px text with a 22 px line height | Follows the system's light or dark mode, native form controls too. Let the page reach the edges of the screen, and keep its content inside the safe areas on every side |
| Glass surface | A 0.5 px border in `--glass-border` and a 1 px highlight in `--glass-highlight` along the inside of the top edge, with a faint outer shadow in black at 6% opacity, 1 px down with a 2 px blur | `--glass-bg` over a 24 px backdrop blur at 180% saturation | Only for the toolbar, tab bar, and sidebar |
| Clear glass | As the glass surface | White at 12% opacity over a 6 px backdrop blur at 150% saturation | Only over photos and video |
| Content column | At most 720 px wide and centered. Beside the sidebar, it fills the pane. Side padding is 4% of the width, from 16 to 20 px | Transparent | Starts below the top safe area. Above a tab bar, leave 96 px plus the bottom safe area free |
| Toolbar | At least 52 px high, 8 px padding above and below and 16 px at the sides, 12 px between items, square corners | Glass | Stays at the top while content scrolls. Actions sit at the trailing end |
| Tab bar | At most 360 px wide and 92% of the window, with 28 px corners, 4 px padding, and 4 px between tabs | Glass | Floats centered, 8 px above the bottom safe area. Gives way to the sidebar at 900 px and wider |
| Tab | At least 44 by 44 px, 14 px corners, icon above the label with 2 px between them | `--label-2`, 11 px medium (500) | The current tab is `--accent-text`, and screen readers hear that it is current |
| Sidebar | 260 px wide and full height, 16 px padding, 4 px between rows | Glass, with a 0.5 px `--separator` line on the content side | Replaces the tab bar at 900 px and wider, and stays in place while content scrolls |
| Sidebar row | At least 44 px high, 8 px padding above and below and 12 px at the sides, 10 px corners, 12 px between icon and label | `--label`, 17 px regular (400) | The current row is `--accent-text` on `--fill-2` in semibold (600), and screen readers hear that it is current |
| Button | At least 44 by 44 px, 20 px side padding, 14 px corners, 8 px between icon and label | 17 px semibold (600) | While pressed, 0.97 scale and 0.85 opacity, over 0.15 s |
| Button styles | Plain has 8 px side padding. A full-width button fills its container | Prominent is white on `--accent-fill`. Tinted is `--accent-text` on `--fill-2`. Plain is `--accent-text` in regular (400) with no background. Destructive is white on `--red-fill` | One or two prominent buttons per view |
| Segmented control | 9 px corners, 2 px padding, 2 px between segments | `--segment-track` | One segment selected at a time |
| Segment | At least 44 px wide and 32 px high, 12 px side padding, 7 px corners | `--label`, 15 px medium (500) | The selected segment is `--segment-selected` with a soft shadow. Each segment tells screen readers whether it is selected. Extend the touch area 7 px above and below and 4 px to each side |
| Switch | A pill of 51 by 31 px with a white 27 px circle, 2 px from its edge, that casts a soft shadow | `--switch-off`, and `--green` when on | The circle moves 20 px in 0.25 s. Extend the touch area 7 px above and below and 4 px to each side. Give it the switch role, and tell screen readers whether it is on |
| List header | 8 px padding above and below, 16 px at the leading end, 32 px at the trailing end | `--label-2`, 13 px, uppercase | |
| Grouped list | 22 px corners that clip the rows, 24 px of space below | `--bg-cell` | |
| List row | At least 44 px high, 11 px padding above and below and 16 px at the sides, 12 px between label and control | `--label`. Between rows, a 0.5 px `--separator` line that starts 16 px in. Chevron in `--label-3` | A row that opens something is a button across its full width |
| Text field | At least 44 px high, 16 px side padding, 14 px corners | `--label` on `--fill-2`, 17 px regular (400) with a 1.2 line height, placeholder in `--placeholder` | A 2 px `--accent` outline while focused |
| Card | 22 px corners, 16 px padding | `--bg-cell` | Content, so never glass |
| Sheet | 22 px corners at the top. Padding of 8 px above, 16 px at the sides, 24 px below. If people can resize it, add a grabber: a pill of 36 by 5 px with 12 px below it | `--bg-cell`, grabber in `--label-4` | |
| Focus ring | 3 px wide, 2 px outside the element, with 6 px corners unless the element has its own | `--accent` | For keyboard focus. In a list row, draw it 3 px inside, because the list clips its edges, and follow the list's corners on the first and last rows |

Follow the system settings:

- **Reduced motion.** Turn off animations and transitions.
- **Reduced transparency.** Every glass surface, clear glass included, turns solid `--bg-elevated`, with no blur.
- **Increased contrast.** Raise `--label-2` to 80% opacity and `--label-3` to 70%. Raise `--separator` to 70% in light mode. In dark mode, give it the red, green, and blue of `--label-2` (235, 235, 245) and an opacity of 50%.

## Verify

Run these before you call the work done.

<!-- repository-only -->
In a repository install, the scripts take seconds, and the contrast script must pass:

```bash
node scripts/contrast.mjs <your-stylesheet>.css --tokens references/tokens.md
node scripts/contrast.mjs --fg "#hex" --bg "#hex"   # a single pair
node scripts/check-refs.mjs
```
<!-- /repository-only -->

- Every text pair must reach 4.5:1 in both color schemes. If a pair fails, change the color, not the size. This skill uses 4.5:1 for all text, which is stricter than Apple's floor for large and bold text (3:1, `accessibility.md › Vision`).
- Without the contrast script (the plugin has none), compute each ratio yourself, with a few lines of your own code if you can run any. Check every text color against each background it sits on:
  1. Blend a partly transparent color with the color beneath it, one channel at a time: multiply the color by its opacity, multiply the color beneath by 1 minus that opacity, and add the two. With stacked layers, start at the solid background and work up, blending each layer with the result so far. The tokens `--label-2`, `--placeholder`, and `--fill-2` are partly transparent.
  2. Make each blended channel linear. Divide it by 255. If the result is 0.03928 or less, divide that by 12.92. Otherwise add 0.055, divide by 1.055, and raise the result to the power of 2.4.
  3. Add up 0.2126 times the linear red, 0.7152 times the linear green, and 0.0722 times the linear blue. The sum is the relative luminance of the color.
  4. Add 0.05 to each luminance, then divide the larger by the smaller. That is the ratio. Report each pair with its ratio.
- Every interactive element must have a hit area of at least 44 by 44 px on layouts that look like iOS.
- The page must not load fonts, icons, or images from outside the file, unless the user asked for them.
- If you can open the page in a browser, check both color schemes and both widths, and look at the console for errors.

## Delivery

- In an artifact, put all of the CSS in the page itself, in one style element, because an artifact is a single file.
- In two or three sentences, say what you applied. Cite the guideline page for each decision that comes from Apple, in the form `buttons.md › Style`. Label your own choices as suggestions.

## Rules of thumb for what you build

- One or two prominent buttons per view. Use style, not size, to show the preferred choice.
- Button labels start with a verb. Use the title-style capitalization that Apple's buttons page recommends for English (`buttons.md › Content`), and the convention in `references/pt-br-copy.md` for Portuguese.
- Do not use Liquid Glass in the content layer, not even for a card "that should look special".
- Do not put color as the only signal for status. Pair it with text or an icon.
- Give every icon-only control an accessible name.
- Do not offer an app-specific light/dark switch to end users. Follow the system setting (`dark-mode.md › Best practices`).

## What does not look like Apple

Check your output against this list before delivery:

- Heavy shadows, rainbow or neon gradients, thick colored borders.
- Liquid Glass or glass blur behind body text.
- Gray text on gray fills that fails 4.5:1.
- Tabs that disappear, or tab items that are disabled instead of explained.
- Alerts used only to show information.
- Thin font weights for small text.
- More than two prominent buttons in one view.
- Long animations that delay the next action.

## Limits

- No Apple logo, no product image, no Apple trademark in an app name. `branding.md › Best practices` says Apple trademarks must not appear in your app name or images.
- No SF font files. Use the system font stack. `typography.md › Using system fonts` says not to embed system fonts.
- No SF Symbols on the web. Use a free icon set with a stroke weight that matches the text beside it, and name the set you used.