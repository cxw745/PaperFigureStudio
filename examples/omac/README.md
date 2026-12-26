# OMAC · 绘图条件和来源

[下载学术版样式 2 可编辑 PPT](OMAC-academic-style-2.pptx?raw=true) · [查看全部八张图](../../README.md#四种画法两种排版)

[Paper Figure Studio](https://github.com/cxw745/PaperFigureStudio) © 2026 cxw745 · [CC BY-NC-SA 4.0](../../LICENSE) · [商业授权申请](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)

[ICML 2026 Oral](https://icml.cc/virtual/2026/oral/71174) · [Shijun Li、Hilaf Hasson、Joydeep Ghosh，arXiv:2505.11765v5](https://arxiv.org/abs/2505.11765v5)

**绘图环境为 Codex，模型 GPT-6.3 Astra，推理强度 Medium。** 图稿为英文，印刷宽度 6.75 英寸。八张矢量 PDF 导出检查中，最小字号为 8.25 pt。绘图模型是本次示例的选择，本地网页和打包命令均不调用模型。

## 生成与比较条件

- 直接版与学术版由两个互不看稿的会话绘制，使用相同的论文文字输入。读取 2026 年 7 月 20 日版全部 29 页，覆盖正文、公式、表格和附录 A–E。排除论文图片及图注，未查看原论文配图。直接版初稿只根据论文文字绘制，导入时由工作台提供白底以支持调色。
- 学术版使用 figure-designer。参考 [MaAS 图 2](https://proceedings.mlr.press/v267/zhang25bi.html) 的独立反馈路径和 [G-Designer 图 3](https://proceedings.mlr.press/v267/zhang25cu.html) 的节点标记。两篇均为 ICML 2025 论文。
- 保存学术版后，从同一稿分别借鉴 [Fitlab](https://muuuuu.org/zh/industry/sports/25541.html) 的分区和 [Funtech](https://muuuuu.org/zh/color/black/25518.html) 的中心构图。案例仅用于设计参考。
- 四张初稿保存后，逐张按[优化原则](../../references/refinement.md)修改。直接版、学术版、Fitlab 由各自初稿的绘制会话修订。Funtech 由第三个同模型、同强度会话依据初稿、设计记录和方法文字修订。
- 仅直接版初稿是无绘图技能的对照。不同路径所用材料和作图时间不同，单次展示无法估计平均增益。

## 如何读图

论文 §3.1 区分已有智能体调整、新增智能体、任务前选队、每步选人和消息路由。§§3.2–3.4 用整个团队的训练成绩评价候选。新候选要重新评分，最终配置按训练成绩选择，随后用于测试。

学术版与两张网页风格稿沿用 §4 的三个初始候选设定，B 和 A 进入比较，得到新候选 D。直接版样式 2 用四个候选示意组内抽样，A 和 D 产生 E。各图的字母独立编号，短提示词、名次和条形长度均为示意。

## Rebuild

Run from the repository root with Node.js 20 or later. The command packages the eight saved SVG drawings without a model or paper download.

~~~sh
node scripts/studio.mjs batch examples/omac/pairs.json --paper OMAC --figure 1 --out figures
~~~

Open `figures/index.html`. Keep `catalog.js` and `versions/` alongside the page. Use the arrow keys for four positions and toggle the draft or refinement at any position.
