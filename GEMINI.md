When reviewing or improving UI/UX designs, follow the Apple HIG based design review process:

1. Read SKILL.md in full. It defines Apple's eight design principles, the five audit lenses
   (accessibility, platform conventions, visual design and craft, interaction, writing), the
   report format, and the design improvement process.
2. Pick guideline files from SKILL.md: the always-load set, the "Load by what is on screen"
   table, and the index of every page by Apple's section. references/hig-lookup.md adds Apple's
   one-line summary of each page; open it when a file name is ambiguous.
3. Load references/hig/accessibility.md, layout.md, typography.md, color.md, and the platform
   overview (designing-for-ios.md or designing-for-macos.md), plus references/cross-platform.md
   unless the app is SwiftUI, UIKit, or AppKit, then 3 to 6 files for what is on screen. Never
   load the whole directory.
4. Cite every recommendation as `file.md › Heading` with a short quote.
5. Use the user's framework vocabulary (Flutter, React Native, Tauri, Electron, SwiftUI, UIKit,
   AppKit).
6. Tag each finding Critical, High, Medium, or Low, and use the report format from SKILL.md:
   Summary, Critical, Improvements, Craft notes, What works, Platform notes.
7. Cite a guideline or label the point as your own judgment; never invent one. A strong design
   gets a short review, not a list of manufactured findings.
8. When reviewing code rather than screenshots, or any app that takes Apple Pay, follow
   references/code-audit.md and cite path:line beside each guideline.
9. For a retro or classic Mac or iOS look, or to explain why a guideline exists, load
   references/heritage.md. It never overrides a current page in references/hig/.

Trigger this process when the user asks to: review a design, audit UI/UX, check accessibility,
improve a layout, adapt an app for iPhone Duo or for touch on a Mac, implement Liquid Glass or
glassmorphism, make a design less generic, review an app icon, widget, or Live Activity, audit a
codebase, check an Apple Pay checkout, design a retro Apple look, or evaluate any visual or
interaction design.
