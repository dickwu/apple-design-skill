# Web build track

Use this file when the user asks you to create a screen, page, or app UI for the web that should look and behave like Apple's platforms. Review requests follow `SKILL.md`. Build requests follow this file.

## Scope

- Output: HTML, CSS, and small JavaScript for the web.
- Look: iOS-like for narrow layouts, macOS-like for wide ones. Say which one you chose.
- Native code (SwiftUI, UIKit, AppKit) and framework code (Flutter, React Native, Tauri, Electron) are out of scope for building here. For those, take the values from `tokens.md` and the names from `cross-platform.md`.

## Steps

1. **Scope the screen.** Who uses it, what job it does, and whether it must work in light and dark mode. Ask one question only if the job is unclear; otherwise state your assumption and build.
2. **Load the references you need.** Always read `tokens.md`. Then load the component pages for what the screen contains, for example:
   - Navigation: `tab-bars.md`, `sidebars.md`, `toolbars.md`
   - Actions and choices: `buttons.md`, `segmented-controls.md`, `toggles.md`, `pop-up-buttons.md`
   - Content: `lists-and-tables.md`, `text-fields.md`, `sheets.md`
   - Layout and adaptation: `layout.md`
   - Text and accessibility: `typography.md`, `accessibility.md`, `writing.md`
   - If the UI is in Brazilian Portuguese, also `pt-br-copy.md`.
3. **Plan the tokens.** Start from `assets/apple-style.css`. Change the accent only if the product needs its own brand color, and then run the contrast check again. Keep the semantic names (`--label`, `--bg-grouped`) so the design still reads as Apple's system.
4. **Build two layers.** The content layer uses standard backgrounds and standard materials. Navigation and controls float above it, and only they may use Liquid Glass (`materials.md › Liquid Glass`).
5. **Use system patterns before custom ones.** On narrow layouts, a bottom tab bar. On wide layouts, a sidebar on the left and a toolbar at the top. Grouped lists for settings. One or two prominent buttons per view. A segmented control for a choice between two to five equal options.
6. **Adapt by layout, not by device.** Switch between narrow and wide layouts by the width of the viewport or container. The example switches at 900 px; that number is a skill suggestion (see `tokens.md`). Respect safe areas, and let text scale with `rem`.
7. **Keep motion short.** Sheets and transitions take 0.3 to 0.4 s. Everything must still work with reduced motion turned on.
8. **Check before you deliver.** Run the checks in "Verify" below.
9. **Deliver.** See "Delivery" below.

## Verify

Run these before you call the work done. Each one takes seconds.

```bash
node scripts/contrast.mjs <your-stylesheet>.css --tokens references/tokens.md
node scripts/check-refs.mjs
```

- The contrast script must pass. If a text pair fails, change the color, not the size. This skill uses 4.5:1 for all text, which is stricter than Apple's floor for large and bold text (3:1, `accessibility.md › Vision`).
- For a single pair, use `node scripts/contrast.mjs --fg "#hex" --bg "#hex"`.
- Every interactive element must have a hit area of at least 44 × 44 px on iOS-like layouts.
- The page must not load fonts, icons, or images from outside the file, unless the user asked for them.
- If you can open the page in a browser, check both color schemes and both widths, and look at the console for errors.

## Delivery

- In an artifact, put the whole stylesheet inside one `<style>` tag. Artifacts cannot use `<link>` to a local file.
- Use `assets/exemplo.html` as the starting point when the screen is similar to its tab bar, list, and segmented control. It is self-contained.
- In two or three sentences, say what you applied. Cite the guideline page for each decision that comes from Apple, in the form `file.md › Heading`. Label your own choices as suggestions.

## Rules of thumb for what you build

- One or two prominent buttons per view. Use style, not size, to show the preferred choice.
- Button labels start with a verb. Use the title-style capitalization that Apple's buttons page recommends for English (`buttons.md › Content`), and the convention in `pt-br-copy.md` for Portuguese.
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
