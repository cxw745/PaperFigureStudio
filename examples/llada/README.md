# LLaDA 配图笔记

[Large Language Diffusion Models](https://arxiv.org/abs/2502.09992) 是 [NeurIPS 2025 Oral](https://neurips.cc/virtual/2025/oral/118609)。两版依据正文 §§2.1–2.4 和公式绘制。读者应能看出训练时哪些位置计入损失，生成时哪些词元进入下一轮预测。

**第一版**按预训练、指令微调、生成逐行读取。竖线分隔提示与回答。生成一行展示一次更新，重复至回答不再有遮盖。

**第二版**把训练和生成并排。训练时每个样本抽取一个遮盖概率 t，微调时保留提示。生成时先并行填入回答，再把本轮置信度较低的预测重新遮盖，保留其余位置。示例从四个遮盖位置开始，首轮保留两处，第二轮填完。短柱只表示置信度的相对高低。词块、词元划分、预测及柱长均为示意。中文和英文各用一句话展示同一过程。

## 这次参考了哪些图

只查看相关论文的表达方式。下表中的四篇都来自 NeurIPS 2025 主会。其他任务应按研究主题和投稿会议重新选择。

| 论文及图号 | 采用的画法 | 方法差异 |
| --- | --- | --- |
| [Encoder-Decoder Diffusion Language Models for Efficient Training and Inference · Fig. 1](https://proceedings.neurips.cc/paper_files/paper/2025/file/172e31282df16359324717fcfbdbead3-Paper-Conference.pdf#page=2) | 用分隔线区分提示与待生成内容 | LLaDA 图中保留单个双向 Transformer |
| [Remasking Discrete Diffusion Models with Inference-Time Scaling · Fig. 1](https://proceedings.neurips.cc/paper_files/paper/2025/file/d877ea0dd78bdbe54830670618c1de09-Paper-Conference.pdf#page=2) | 每个位置对应一列，展示词的变化 | 这里只重新遮盖本轮低置信度预测，已保留的词不改 |
| [Accelerated Sampling from Masked Diffusion Models via Entropy Bounded Unmasking · Fig. 1](https://proceedings.neurips.cc/paper_files/paper/2025/file/510e22f4a2da5212a64f1591736e2eaf-Paper-Conference.pdf#page=3) | 将判断依据放在相应词元旁 | 短柱表示预测置信度，不表示熵预算 |
| [dKV-Cache: The Cache for Diffusion Language Models · Fig. 1](https://proceedings.neurips.cc/paper_files/paper/2025/file/db0ee27cb50dd9087b133f6e7d28a90e-Paper-Conference.pdf#page=4) | 用一致的形状和颜色标示词元状态 | 蓝色表示可见内容，橙色虚线标示遮盖，图中没有缓存模块 |

## Reproduce the two drafts

From the repository root, use a new source directory. The drawing script preserves existing source files. The viewer opens the latest version. Choose English at the top to inspect both English SVGs.

~~~sh
node examples/llada/draw.mjs figures/source
node scripts/studio.mjs add figures/source/direct.json --paper LLaDA --figure 1 --note "Draw directly from the paper"
node scripts/studio.mjs add figures/source/refined.json --paper LLaDA --figure 1 --note "Align the tokens across decoding steps"
~~~

The first draft organizes the method by stage. The second uses the four references above for prompt boundaries, stable token columns, per-token cues and state encoding. The example uses the low-confidence remasking strategy described in §2.4. It illustrates two rounds of sampling. The words and confidence bars are illustrative. No model was run.
