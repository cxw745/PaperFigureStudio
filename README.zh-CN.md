# Paper Figure Studio · 论文绘图与批注

**Agent 技能负责读论文、画图，本地网页负责调色、批注和对比版本。**

[下载离线示例](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [English](README.md) · [技能入口](SKILL.md) · [自定义图稿格式](docs/format.md)

## 附上论文，把这段话复制给 Agent

使用可以读写文件和运行终端命令的 Agent。环境准备、绘图和生成网页都交给它。

~~~text
请用 https://github.com/cxw745/PaperFigureStudio 处理我附上的论文。
优先复用本地副本，没有就克隆到独立的工具目录。阅读 SKILL.md，
按其中的流程直接帮我完成绘图。根据论文文字和公式设计原创的英文
方法总览图，核对内容，生成可编辑图源，打开 figures/index.html
并把链接发给我。保留论文原稿，不上传论文或图稿。后续修订沿用
同一图号，在原审图页追加版本。
~~~

Agent 需要能访问仓库或已有的本地副本。审图网页可离线使用。处理未公开的论文前，请确认所用 Agent 的数据处理方式。

## 前后对比

初稿用三段文字解释两种计算方式。新版用横框和竖框标出先合并哪些概率，读者可以直接比较两种运算顺序。

![图 2 从文字初稿到矩阵对照图](docs/compare-zh.png)

解压[离线示例](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip)，双击 `index.html`。首次打开为英文，在右上角选择「中文」。示例图会同步切换，自己的论文图只有在提供对应译文时才会切换。

点击「图 2 → 前后对比」。选「版本对比」查看两次修订，选「配色前后」对照原稿和当前样式。

## 审图与批注

![论文图配色与版本选择](docs/studio-zh.png)

1. **配色**　首次打开沿用图稿原色。点某一行的「设主色」，再点另一组件名称，试用色轮建议。还可以调明度、饱和度、透明度和文字颜色。展开整图色盘可粘贴 Color Hunt 链接。
2. **样式和底色**　试用分区外框、标题色带、圆形编号、直角或圆角连线，也可单独改每个分区的底色。
3. **批注**　在图上点选、圈画或标箭头，在右侧填写对应编号的意见。
4. **交给 Agent**　点击「复制配色与批注」，粘贴到对话中。也可以导出带意见的 PNG。下载 SVG 会保留当前样式，不含批注。

![在 RAG 示例上标出修改位置并填写意见](docs/feedback-zh.png)

点击「复制配色与批注」，把复制的内容接在下面这段话后面，再发给 Agent。

~~~text
请按以下意见修改可编辑图源，保留我没有标记的部分。沿用原图号追加新版，
简要说明改动，把原来的审图链接发给我，方便我对比前后效果。
~~~

<details>
<summary>查看样式面板</summary>

![分区、编号和连线样式](docs/styles-zh.png)
</details>

## 给 Agent 的参考

先读 [SKILL.md](SKILL.md) 和[绘图方案格式](docs/format.md)。由 Agent 理解论文并准备绘图方案或 SVG，使用 Node.js 20 及以上版本渲染和管理审图页。

<details>
<summary>可选安装、命令行和版本管理</summary>

经用户同意后，Agent 可为 Codex 安装个人技能。

~~~sh
git clone https://github.com/cxw745/PaperFigureStudio.git "$HOME/.codex/skills/paper-figure-studio"
~~~

### 用命令行生成

在仓库目录执行以下命令可生成示例。无需安装 JavaScript 依赖。

~~~sh
node scripts/studio.mjs add examples/retrieval.json --paper RAG --figure 1 --label 检索
node scripts/studio.mjs add examples/mixture-v1.json --figure 2 --label 文档聚合 --note 初版
node scripts/studio.mjs add examples/mixture-v2.json --figure 2 --label 文档聚合 --note 增加矩阵对照
node scripts/studio.mjs list
~~~

打开 `figures/index.html`。每篇论文固定一个 `--out` 目录。更新时沿用图号，添加新图时换图号。刷新网页即可查看新增版本。与最近版本内容、标题和备注完全相同的提交不会重复添加。

也可直接读取 Markdown、纯文本、TeX 或带文本层的 PDF。PDF 需要在选用的 Python 3 环境中安装 [pypdf](https://pypdf.readthedocs.io/)。

~~~sh
node scripts/studio.mjs paper paper.pdf --paper 示例论文 --out study/figures
~~~

单独运行这条命令会从摘要或开篇提取最多六句，生成阅读概览。绘制方法图请使用上面的 Agent 流程，或通过 `--plan` 传入绘图方案。扫描版 PDF 需先做文字识别。

每个版本保存在 `versions/图号/版本号/`。要从旧版继续，复制对应版本的图源到工作区，调整后以相同图号重新添加。网页和版本目录请一起保留。批注和临时配色按版本保存在当前浏览器，迁移设备或清除浏览器数据前请先导出。

旧版审图页可运行 `node scripts/studio.mjs upgrade --out figures` 原位升级。工具会备份原网页，保留版本目录和批注存储标识。

</details>

## 来源与许可

示例根据 Lewis 等人在 NeurIPS 2020 发表的 [RAG 论文](https://arxiv.org/abs/2005.11401) 第 2.1、2.2 节文字和公式重新设计，未参考原图。示例中三篇文档和三个词元位置只用于解释运算顺序。

本项目原创代码与文档使用 [MIT 许可](LICENSE)。HKUSTDial 的 figure-designer 使用独立的 CC BY-NC-SA 4.0 许可，仓库未收录其源码。完整致谢和预设参考见 [Credits](README.md#credits-and-license)。
