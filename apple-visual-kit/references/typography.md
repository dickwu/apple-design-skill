# 排版标准（apple-visual-kit）

## 1. 字号层级（iOS Dynamic Type 默认档）

| 样式 | 字重 | 字号 | 行高 | 强调字重 | CSS (rem, 16px) |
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

- 默认 17pt，最小 11pt（iOS/iPadOS）；macOS 默认 13pt，最小 10pt。
- 小字避免 Ultralight / Thin / Light，选 Regular 以上；细字重配更大字号。
- 字距（Web 建议）：Large Title & Title 1 `-0.02em`；Title 2 `-0.015em`；Title 3 `-0.01em`；Caption 1 `+0.01em`；Caption 2 `+0.02em`；其余 0。
- 动态字号下保持层级相对关系；放大字号时优先放大读者关心的内容。

## 2. 字体族

| 角色 | 字体 |
| --- | --- |
| 系统无衬线 | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| 衬线（品牌/声明） | `ui-serif, "New York", Georgia, serif` |
| 等宽（代码/数据） | `ui-monospace, "SF Mono", Menlo, Consolas, monospace` |
| 中文标题 | 苹方 / 思源黑体 / HarmonyOS Sans（粗体） |
| 中文正文 | 苹方 / 思源黑体 Regular–Medium |

规则：
- 字族 ≤ 3（中文标题/正文同族 + 英文注释 + 等宽点缀已是上限）。
- 正文、界面标签用系统字体；品牌个性只放在**标题大字、内容层、少数时刻**。
- 不做花体/艺术字；不做夸张描边。
- 中文不自动断词，手动断行；中英文/数字间留空隙。

## 3. 排印原则

- **层级 = 字号 + 字重 + 颜色**，不要靠加粗边、描边、阴影堆层级。
- 标题 ≤ 2 行；正文每段 ≤ 3 行；单行宽度 ≤ 720px（约 40–45 汉字）。
- 3 行以上正文不要压行高（tight leading 只用于单行/两行的紧凑容器）。
- 对齐建立秩序；缩进表达从属；相关元素成组（留白或细分割线）。
- 重要信息放上/左；渐进披露：先给结论，再展开细节。
- 不要给所有内容同样字重；建立 3–4 级层级就够。
- 数字与数据：大数字用较大字号 + 粗体；小数/单位放小字号辅助。

## 4. 画布换算（视频/图片用）

1080×1440 或 1080×1920 画布上，把 iOS pt 按比例放大即可：

| 用途 | 建议字号（1080 宽画布） |
| --- | --- |
| 封面主标题 | 96–144px，Bold/Black，字距 -0.02em |
| 页面标题 / 章节标题 | 64–88px，Bold |
| 副标题 | 32–40px，Semibold |
| 正文 | 28–36px，Regular/Medium |
| 标签 / eyebrow | 22–26px，Medium/Semibold，可选全大写英文 + 字距 |
| 字幕（1080p 竖屏） | 40–56px，Semibold/Bold，描边或底条保证对比 |
| 注释 / 来源 | 22–24px，Regular |

正文不小于 28px（1080 宽），注释不小于 22px。小字放不下就删字。
