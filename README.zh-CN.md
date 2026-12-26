# Paper Figure Studio · 论文绘图与批注

**给 Agent 一篇论文，打开一个审图网页。** 在网页里试配色和样式，需要改的地方直接圈出来，连同编号和意见发回 Agent。下一版仍在同一页。

[下载离线示例](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [English](README.md) · [技能入口](SKILL.md) · [自定义图稿格式](docs/format.md)

![论文图配色与版本选择](docs/studio.png)

## 先试一遍

解压离线示例，双击 `index.html`。在顶部点图 2，通过版本下拉框切换 v1 和 v2。两版都解释 RAG 如何合并不同文档的证据。第二版画出了两种运算顺序。

1. **配色**　首次打开沿用图稿原色。点某一行的「设主色」，再点另一组件名称，试用色轮建议。还可以调明度、饱和度、透明度和文字颜色。展开整图色盘可粘贴 Color Hunt 链接。
2. **样式和底色**　试用分区外框、标题色带、圆形编号、直角或圆角连线，也可单独改每个分区的底色。
3. **批注**　在图上点选、圈画或标箭头，在右侧填写对应编号的意见。
4. **交给 Agent**　点击「复制配色与批注」，粘贴到对话中。也可以导出带意见的 PNG。下载 SVG 会保留当前样式，不含批注。

![在 RAG 示例上标出修改位置并填写意见](docs/feedback.png)

## 用自己的论文

推荐使用能阅读文稿、写文件和运行命令的 Agent，安装 Node.js 20 或更新版本。可直接让 Agent 阅读仓库中的 [SKILL.md](SKILL.md)。Codex 用户也可以安装为个人技能。

~~~sh
git clone https://github.com/cxw745/PaperFigureStudio.git "$HOME/.codex/skills/paper-figure-studio"
~~~

在论文项目里新开对话，附上论文即可。例如

> 用 $paper-figure-studio 根据这篇论文的方法文字绘制一张原创总览图，先给我审图页，暂不替换正文。

Agent 负责理解方法并编写可编辑的绘图方案。可选的 [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/main/skills/figure-designer) 帮助构图与审阅。审图页在浏览器本地运行，不会自动发送论文或批注。使用联网 Agent 前请自行确认论文的保密要求。

## 用命令行生成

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

## 来源与许可

示例根据 Lewis 等人在 NeurIPS 2020 发表的 [RAG 论文](https://arxiv.org/abs/2005.11401) 第 2.1、2.2 节文字和公式重新设计，未参考原图。示例中三篇文档和三个词元位置只用于解释运算顺序。

本项目原创代码与文档使用 [MIT 许可](LICENSE)。HKUSTDial 的 figure-designer 使用独立的 CC BY-NC-SA 4.0 许可，仓库未收录其源码。完整致谢和预设参考见 [Credits](README.md#credits-and-license)。
