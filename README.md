# Paper Figure Studio · 论文绘图与批注

[English](README.en.md) · [Agent Skill](SKILL.md) · [示例图源与复现步骤](examples/omac/README.md)

[CC BY-NC-SA 4.0](LICENSE) · 非商业使用 · [申请商业授权](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)

**一篇论文，一个审图页。四种画法各有两种排版。左右键选图，一键切换样式 1 和样式 2。**

Agent 负责读论文、核对方法和画图。本地脚本把图稿整理进一个能调色、批注和对比的离线网页。

## 第一次用？附上论文，复制这段给 Agent

~~~text
请下载或复用 https://github.com/cxw745/PaperFigureStudio，
按仓库根目录的 SKILL.md 为附件论文画英文方法总览图，完成后把审图链接发给我。
~~~

## 四种画法，两种排版

**示例模型为 GPT-6.3 Astra，推理强度 Medium。** 同一篇 ICML 2026 Oral 论文 [OMAC](https://icml.cc/virtual/2026/oral/71174)，同一份文字输入。下方八张图均可点击查看矢量原稿。

| 画法 | 样式 1 | 样式 2 |
| --- | --- | --- |
| 直接版 | [![直接版样式 1](examples/omac/direct/direct-studio.svg)](examples/omac/direct/direct-studio.svg) | [![直接版样式 2](examples/omac/direct/refined.svg)](examples/omac/direct/refined.svg) |
| 学术版 | [![学术版样式 1](examples/omac/designed/academic.svg)](examples/omac/designed/academic.svg) | [![学术版样式 2](examples/omac/designed/refined/academic.svg)](examples/omac/designed/refined/academic.svg) |
| Fitlab | [![Fitlab 样式 1](examples/omac/designed/style-a.svg)](examples/omac/designed/style-a.svg) | [![Fitlab 样式 2](examples/omac/designed/refined/style-a.svg)](examples/omac/designed/refined/style-a.svg) |
| Funtech | [![Funtech 样式 1](examples/omac/designed/style-b.svg)](examples/omac/designed/style-b.svg) | [![Funtech 样式 2](examples/omac/designed/funtech/refined.svg)](examples/omac/designed/funtech/refined.svg) |

**这一轮我选了学术版的样式 2。** 样式 1 用一条回传箭头交代下一轮，版面更紧凑。样式 2 给新候选 D 单独留了一行，可以顺着箭头看到它如何接受同一团队的评测，再和 A、B、C 一起重新排名。

[下载可编辑 PowerPoint 示例（学术版 · 样式 2）](examples/omac/OMAC-academic-style-2.pptx?raw=true) · [下载离线审图包](https://github.com/cxw745/PaperFigureStudio/releases/latest)

## 其他用法

附上 PDF、LaTeX 源文件或论文链接即可。Agent 需要能读写文件、运行命令和访问网页。也可以把“方法总览图”换成“引言案例图”或“实验图”，画实验图时请附数据和指标定义。

<details>
<summary>可选：在 Codex 中安装一次，以后跨项目使用</summary>

~~~text
请用 $skill-installer 将 https://github.com/cxw745/PaperFigureStudio 的根目录安装为 paper-figure-studio，已有安装请保留。
~~~

下次附上论文后直接发送 `$paper-figure-studio 为这篇论文画英文方法总览图。`

</details>

### 选中一张后，怎么继续？

| 想做什么 | 操作和可复制的指令 |
| --- | --- |
| 只改一张 | 圈选位置并填写意见，点“复制批注”，粘贴给 Agent。想改颜色也可以直接写在批注里。 |
| 再试一种风格 | 点“下轮稿数”，选 1，复制给 Agent。也可以说“再找一个没用过的网站，按新风格画两种排版。” |
| 交付定稿 | “导出当前选中稿的 SVG、矢量 PDF 和 PNG，保留现有配色，不带批注。”若已在网页调色，请附上下载的 SVG。 |

批注保存在当前浏览器里，点“复制”后需要粘贴给 Agent。新稿完成后刷新原页面即可。若 Agent 运行在远端，请让它打包整个 `figures/` 目录，下载解压后打开 `index.html`。

## 四组图的绘制条件

这八张英文方法图都由 Codex 中的 **GPT-6.3 Astra（Medium）** 绘制。直接版与学术版使用独立会话，读取同一份 [OMAC 论文 v5](https://arxiv.org/abs/2505.11765v5) 全部 29 页的文字、公式和附录，排除了原图、图内标记和图注。保存学术版后才查网页设计参考。模型和推理强度是本次示例的条件，工具本身不绑定模型。

| 样式 1 | 绘制条件 | 样式 2 的[排版变化](references/refinement.md) |
| --- | --- | --- |
| [直接版](examples/omac/direct/direct-studio.svg) | 仅依据论文文字 | [跟踪候选提示词的变化](examples/omac/direct/refined.svg) |
| [方案一 · 学术版](examples/omac/designed/academic.svg) | 使用 figure-designer，参考两篇 ICML 2025 论文 | [给新候选 D 单列一次团队评测](examples/omac/designed/refined/academic.svg) |
| [方案二 · Fitlab](examples/omac/designed/style-a.svg) | 参考 [Fitlab](https://muuuuu.org/zh/industry/sports/25541.html) 的双色分区 | [展示候选集合如何扩大](examples/omac/designed/refined/style-a.svg) |
| [方案三 · Funtech](examples/omac/designed/style-b.svg) | 参考 [Funtech](https://muuuuu.org/zh/color/black/25518.html) 的中心构图 | [用弧线标出返回评测的路径](examples/omac/designed/funtech/refined.svg) |

只有直接版样式 1 没有使用绘图指南。候选提示词与排名用于解释算法，不代表逐条实验成绩。单篇示例展示设计取舍，无法据此估计工具的平均收益。[完整条件及来源](examples/omac/README.md)

## 审图和改稿

![圈选候选 D 并写下修改意见](docs/omac/annotate-zh.png)

- **切换与对比**。第一张是直接版。按 ← / → 轮看四张，点“看样式 2”保留当前序号，点“对比图稿”并排看两种排版。下拉框保留历次版本。
- **下轮稿数**。选择新风格数量，点“复制给 Agent”。每种风格查找一个未用过的网站，新增两种排版。网页不会联网生成。
- **配色与样式**。从图稿原色开始，设定主色，试用建议色或导入 Color Hunt 色盘。按图源支持情况调整分区、底色与连线。
- **批注与导出**。“复制批注”保留图稿标识、坐标和手写意见，不附加配色或样式参数。下载 SVG 可保留当前样式，导出 PNG 可保留批注。
- **按批注修改**。复制意见时会带上所选图稿编号。下一版只新增修改后的那一张，可与选中的来源图比较。

<details>
<summary>给 Agent 的运行说明</summary>

Node.js 20+。参阅[绘图指南](references/visual-design.md)、[网页风格参考](references/web-variants.md)、[图源格式](docs/format.md)和[多稿清单](docs/variants.md)。以下命令在本地重建示例。

~~~sh
node scripts/studio.mjs batch examples/omac/pairs.json --paper OMAC --figure 1 --out figures
~~~

打开 figures/index.html，保留 catalog.js 与 versions 目录。界面默认中文，可切换英文。只有提供译本时才切换图内语言。PNG 输入只能批注。旧版页面可用 `node scripts/studio.mjs upgrade --out figures` 升级，该命令会备份原页面。

</details>

## 四组排版对比

![直接版](docs/omac/compare-1.png)
![学术版](docs/omac/compare-2.png)
![Fitlab](docs/omac/compare-3.png)
![Funtech](docs/omac/compare-4.png)

## 五图上手指南

| 四种画法 | 另一种排版 | 选择学术版的理由 |
| --- | --- | --- |
| ![样式 1](docs/omac/guide/01.png) | ![样式 2](docs/omac/guide/02.png) | ![设计对比](docs/omac/guide/03.png) |

| 圈选并复制批注 | 把提示词发给 Agent |
| --- | --- |
| ![添加批注](docs/omac/guide/04.png) | ![使用方法](docs/omac/guide/05.png) |

## 来源与许可

自 v0.5.0 起，仓库内由项目作者享有权利的全部内容统一采用 [CC BY-NC-SA 4.0（署名－非商业性使用－相同方式共享）](LICENSE)，包括代码、脚本、Skill、文档、模板和原创示例图。© 2026 cxw745。

- **非商业使用**。可以在许可范围内使用、复制、修改和分享。公开分享时请保留作者署名、版权和许可信息，附上项目及许可链接，并注明改动。
- **相同方式共享**。对外分享改编作品时，须按同一许可、含相同许可要素的后续版本或官方认可的兼容许可授权改编部分。仅在本地修改无须公开。
- **商业授权**。如需将本项目用于以商业利益或报酬为主要目的的活动，请先[联系作者 cxw745](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)取得单独书面授权。Issue 公开可见，只需简述用途，请勿提交保密资料。提交申请不代表已获许可。
- **使用工具绘图**。独立创作的论文和图稿不会仅因使用本工具而自动适用本许可。复制或改编仓库中的示例、模板或审图页时，仍须遵守相应许可。此前按 MIT 发布的版本继续适用当时的许可。

署名示例： [Paper Figure Studio](https://github.com/cxw745/PaperFigureStudio) © 2026 cxw745，[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。本次修改了图稿布局与配色。

示例依据 Shijun Li、Hilaf Hasson 和 Joydeep Ghosh 的 [OMAC](https://arxiv.org/abs/2505.11765v5) 绘制。网页参考来自 [MUUUUU](https://muuuuu.org/zh/)。

学术构图使用 Yuyu Luo 及贡献者的 [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer)。本仓库未打包该技能。它单独采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)，使用或改编该材料时请遵守署名、非商业性使用及相同方式共享等条款。第三方资料沿用各自许可。
