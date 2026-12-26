# Paper Figure Studio · 论文绘图与批注

[English](README.en.md) · [下载离线示例](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [Agent Skill](SKILL.md)

**把论文交给 Agent，在浏览器里改配色、圈出要改的细节，刷新同一页就能对比新旧版本。**

![LLaDA 的两种构图，左图按阶段排列，右图逐轮对齐词元](docs/llada/compare-zh.png)

## 附上论文，把这段话复制给 Agent

~~~text
请用 https://github.com/cxw745/PaperFigureStudio 给附件论文画一张方法总览图。
复用本地仓库或克隆到独立工具目录，阅读 SKILL.md 并替我执行。
先用 figure-designer 构思。按我的投稿会议和研究主题查找相关论文，
看它们的方法图和图注，简要列出图号和借鉴理由。篇数按相关性决定。
根据本文正文和公式原创绘制可编辑 SVG，核对图意并检查排版。
给我 figures/index.html 链接，后续改稿在同一图号下追加版本。
保留论文原稿。检索只用公开主题词，不要上传论文或图稿。
~~~

使用能读文件和运行命令的 Agent。可以附上目标会议、研究方向和图中文字语言。**Agent 负责检索与绘图**，审图页可离线打开。使用未公开稿件前，请检查所选 Agent 的数据处理方式。

## 同一篇论文，两种画法

示例选自 [NeurIPS 2025 Oral《Large Language Diffusion Models》](https://neurips.cc/virtual/2025/oral/118609)。同一个 Agent 模拟两种委托方式，方便比较构图。图中的用词和置信度仅作示意。

- **直接让 Agent 读论文画图**。第一版按预训练、指令微调、生成分三行，便于对照各阶段遮盖哪些位置。
- **先看同领域的方法图**。第二版把训练和生成并排，右侧每列固定一个位置。沿着两条短柱往下看，就能看出“海水深蓝”中的“水、深”如何被重新遮盖，再填入“面、湛”。

[查看本次参考的四篇论文、图号与构图取舍](examples/llada/README.md) · [查看绘图源码](examples/llada/draw.mjs)

## 在网页里改一版

解压[离线示例](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip)，直接打开 **index.html**。默认中文，顶部可切换 English。图稿提供译本时，图中文字一起切换。

![审图页中的 LLaDA 图和右侧组件色盘](docs/llada/studio-zh.png)

1. **配色**。保留原稿色开始。设定主色后，点另一个组件试配色建议，也可以调明度、饱和度、透明度和文字颜色。整图色盘支持 Color Hunt 链接。
2. **样式与底色**。试试分区框、标题色带、连线转角，分别调画布和分区底色。可用选项取决于图源绑定。
3. **批注**。圈出要改的部分，按编号写意见。点“复制配色与批注”发回 Agent，或导出批注 PNG。下载的 SVG 保留样式，不含批注。
4. **前后对比**。看相邻版本，或在同一版里比较改色前后。图号分组，刷新可见新增版本。

![圈出置信度短柱和模型框，按编号写意见](docs/llada/feedback-zh.png)

~~~text
请按下面的配色和编号批注修改图源，保留未标记的部分。
在原图号下追加一版，写明改动，给我同一个链接做前后对比。
~~~

<details>
<summary>只改配色会怎样？</summary>

![同一图稿采用原始配色与紫杉色盘](docs/llada/color-zh.png)
</details>

<details>
<summary>给 Agent 的运行说明</summary>

阅读 [SKILL.md](SKILL.md) 和 [图源格式](docs/format.md)。生成页面需要 Node.js 20+，[示例复现命令](examples/llada/README.md#reproduce-the-two-drafts)可直接运行。独立的 `paper FILE` 命令只摘录原文，方法图由 Agent 阅读论文后绘制。PDF 文字检查另需 Python 和 pypdf。

每篇论文保留一个完整的 figures 目录。批注保存在当前浏览器，换设备或清理数据前先导出。PNG 输入仅支持批注。升级旧页面使用 `node scripts/studio.mjs upgrade --out figures`，旧入口会备份，图稿和版本目录保留。
</details>

## 来源与许可

示例依据 Nie 等人的[论文 §§2.1–2.4](https://arxiv.org/abs/2502.09992)原创绘制。构图参考 [HKUSTDial / Supervisor-Skills 的 figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer)，该技能按 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 独立许可，仓库未包含其源码。项目原创代码和文档采用 [MIT](LICENSE)。第三方资料沿用各自许可。
