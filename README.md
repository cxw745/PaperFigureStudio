# Paper Figure Studio · 论文绘图与批注

[English](README.en.md) · [Agent Skill](SKILL.md) · [示例图源与复现步骤](examples/omac/README.md)

[CC BY-NC-SA 4.0](LICENSE) · 非商业使用 · [申请商业授权](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)

**一篇论文，一个审图页。默认四张初稿、四张优化稿。左右键选图，一键切换同一张图的优化前后。**

Agent 负责读论文、核对方法和画图。本地脚本把图稿整理进一个能调色、批注和对比的离线网页。

**示例绘图模型为 GPT-6.3 Astra，推理强度 Medium。** 下图是 ICML 2026 Oral 论文 [OMAC](https://icml.cc/virtual/2026/oral/71174) 的方案二。左图把三次评测逐行展开，右图让三条提示词共用一条评测路径，并标出新候选 D 如何加入下一轮。

![OMAC 方案二 Fitlab 初稿与优化稿](docs/omac/pair-zh.png)

## 第一次用？附上论文，复制这段给 Agent

把 PDF 或 LaTeX 源文件拖进对话框，也可以给出可公开访问的论文链接。使用能读写文件、运行命令和访问网页的 Agent。下面这段默认生成英文方法总览图，**无需自己安装或运行脚本**。

~~~text
请用 https://github.com/cxw745/PaperFigureStudio 为我提供的论文画一张英文方法总览图。
请直接完成准备、绘图、检查和交付，不要只给我教程或绘图提示词。

先检查本地是否已有支持配对审图的版本和 Node.js 20+。能复用就复用，
否则把仓库下载到独立工具目录，按根目录 SKILL.md 执行。保留已有文件。
通读正文、公式和附录，排除这篇论文的插图、图内标记和图注。
先只凭文字画直接版并保存，再按技能说明读取独立的 figure-designer，
结合目标会议和主题选相关论文作参考，画出学术版。保存后再去 MUUUUU
选两个不同的网站，各自从学术版出发画一稿。按优化指南分别改进这四张初稿。

让读者能沿一个例子看懂关键操作。按论文版宽检查文字、连线和灰度效果。
把四组八张图放进同一审图页，保留 SVG 与配套 JSON。打开页面验证后，
给我可点击的审图链接、预览图、推荐稿及理由，说明参考来源和未完成的检查。
只用公开主题词搜索。不要改论文、上传稿件或发布结果。
~~~

**按需补一句**，例如“目标会议是 ACL，画引言案例图，突出两个相似输入为什么得到不同结果”。画实验图时请附原始数据和指标定义。未公开论文请先确认所用 Agent 的数据处理方式。

### 想在 Codex 里长期使用？

另开一次对话，复制下面的安装请求。只画这一次可以跳过。

~~~text
请用 $skill-installer 把 https://github.com/cxw745/PaperFigureStudio
安装为当前用户跨项目可用的 Codex Skill。仓库根目录就是技能目录，
使用 --repo cxw745/PaperFigureStudio --path . --name paper-figure-studio。
如已安装，先核对功能并保留本地修改，不要覆盖。检查 Node.js 20+、
scripts/studio.mjs 和 docs/variants.md。按 examples/omac/README.md
在独立目录重建示例，确认能看到四对图。告诉我安装路径和调用方式。
本次只验证示例，不修改论文，也不发布任何内容。
~~~

下一轮对话输入 `$`，选择 **paper-figure-studio**，附上论文和下面这句话。

~~~text
$paper-figure-studio 请为附件论文画英文方法总览图，按默认流程做四组对比，完成后打开审图页。
~~~

其他 Agent 可以直接读取仓库根目录的 [SKILL.md](SKILL.md)。当前项目的网页打包脚本只需 Node.js 20+，无需 npm 安装或 API Key。检索参考、读 PDF 和绘图由 Agent 完成，可能需要额外的联网、文件或运行权限。[figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) 需按其许可单独使用。无法读取时，Agent 应说明缺少了哪一步。

### 选中一张后，怎么继续？

| 想做什么 | 操作和可复制的指令 |
| --- | --- |
| 只改一张 | 在图上圈出位置，填写意见，点“复制配色与批注”，粘贴给 Agent，再加一句“只改我标出的地方，下一版只加这一张，保留旧版。” |
| 再试一种风格 | 点“下轮稿数”，选 1，复制给 Agent。也可以说“再找一个没用过的网站，追加一张新风格初稿和一张优化稿。” |
| 交付定稿 | “导出当前选中稿的 SVG、矢量 PDF 和 PNG，保留现有配色，不带批注。”若已在网页调色，请附上下载的 SVG。 |

批注保存在当前浏览器里，点“复制”后需要粘贴给 Agent。新稿完成后刷新原页面即可。若 Agent 运行在远端，请让它打包整个 `figures/` 目录，下载解压后打开 `index.html`。

## 四组前后对比

这八张英文方法图都由 Codex 中的 **GPT-6.3 Astra（Medium）** 绘制。直接版与学术版使用独立会话，读取同一份 [OMAC 论文 v5](https://arxiv.org/abs/2505.11765v5) 全部 29 页的文字、公式和附录，排除了原图、图内标记和图注。保存学术版后才查网页设计参考。模型和推理强度是本次示例的条件，工具本身不绑定模型。

| 初稿 | 绘制条件 | 按[指南](references/refinement.md)优化 |
| --- | --- | --- |
| [直接版](examples/omac/direct/direct-studio.svg) | 仅依据论文文字 | [跟踪候选提示词的变化](examples/omac/direct/refined.svg) |
| [方案一 · 学术版](examples/omac/designed/academic.svg) | 使用 figure-designer，参考两篇 ICML 2025 论文 | [给新候选 D 单列一次团队评测](examples/omac/designed/refined/academic.svg) |
| [方案二 · Fitlab](examples/omac/designed/style-a.svg) | 参考 [Fitlab](https://muuuuu.org/zh/industry/sports/25541.html) 的双色分区 | [展示候选集合如何扩大](examples/omac/designed/refined/style-a.svg) |
| [方案三 · Funtech](examples/omac/designed/style-b.svg) | 参考 [Funtech](https://muuuuu.org/zh/color/black/25518.html) 的中心构图 | [用弧线标出返回评测的路径](examples/omac/designed/funtech/refined.svg) |

只有直接版初稿没有使用绘图指南。候选提示词与排名用于解释算法，不代表逐条实验成绩。单篇示例展示设计取舍，无法据此估计工具的平均收益。[完整条件及来源](examples/omac/README.md)

## 审图和改稿

![OMAC 的方案切换、画布与调色工具](docs/omac/gallery-zh.png)

- **切换与对比**。第一张是直接版。按 ← / → 轮看四张，点“看优化稿”保留当前序号，点“前后对比”并排看四组。下拉框保留历次版本。
- **下轮稿数**。选择新风格数量，点“复制给 Agent”。每种风格查找一个未用过的网站，新增初稿与优化稿各一张。网页不会联网生成。
- **配色与样式**。从图稿原色开始，设定主色，试用建议色或导入 Color Hunt 色盘。按图源支持情况调整分区、底色与连线。
- **批注与导出**。圈选后写意见，复制配色与坐标，或导出带批注的 PNG。下载的 SVG 保留样式，不带批注。各稿分别保存，换设备前请导出。
- **按批注修改**。复制意见时会带上所选图稿编号。下一版只新增修改后的那一张，可与选中的来源图比较。

<details>
<summary>给 Agent 的运行说明</summary>

Node.js 20+。参阅[绘图指南](references/visual-design.md)、[网页风格参考](references/web-variants.md)、[图源格式](docs/format.md)和[多稿清单](docs/variants.md)。以下命令在本地重建示例。

~~~sh
node scripts/studio.mjs batch examples/omac/pairs.json --paper OMAC --figure 1 --out figures
~~~

打开 figures/index.html，保留 catalog.js 与 versions 目录。界面默认中文，可切换英文。只有提供译本时才切换图内语言。PNG 输入只能批注。旧版页面可用 `node scripts/studio.mjs upgrade --out figures` 升级，该命令会备份原页面。

</details>

## 来源与许可

自 v0.5.0 起，仓库内由项目作者享有权利的全部内容统一采用 [CC BY-NC-SA 4.0（署名－非商业性使用－相同方式共享）](LICENSE)，包括代码、脚本、Skill、文档、模板和原创示例图。© 2026 cxw745。

- **非商业使用**。可以在许可范围内使用、复制、修改和分享。公开分享时请保留作者署名、版权和许可信息，附上项目及许可链接，并注明改动。
- **相同方式共享**。对外分享改编作品时，须按同一许可、含相同许可要素的后续版本或官方认可的兼容许可授权改编部分。仅在本地修改无须公开。
- **商业授权**。如需将本项目用于以商业利益或报酬为主要目的的活动，请先[联系作者 cxw745](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)取得单独书面授权。Issue 公开可见，只需简述用途，请勿提交保密资料。提交申请不代表已获许可。
- **使用工具绘图**。独立创作的论文和图稿不会仅因使用本工具而自动适用本许可。复制或改编仓库中的示例、模板或审图页时，仍须遵守相应许可。此前按 MIT 发布的版本继续适用当时的许可。

署名示例： [Paper Figure Studio](https://github.com/cxw745/PaperFigureStudio) © 2026 cxw745，[CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。本次修改了图稿布局与配色。

示例依据 Shijun Li、Hilaf Hasson 和 Joydeep Ghosh 的 [OMAC](https://arxiv.org/abs/2505.11765v5) 绘制。网页参考来自 [MUUUUU](https://muuuuu.org/zh/)。

学术构图使用 Yuyu Luo 及贡献者的 [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer)。本仓库未打包该技能。它单独采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)，使用或改编该材料时请遵守署名、非商业性使用及相同方式共享等条款。第三方资料沿用各自许可。
