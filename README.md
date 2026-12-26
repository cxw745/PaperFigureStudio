# Paper Figure Studio

**Give your agent a paper. Keep every figure revision in one local review page.**

[中文使用说明](README.zh-CN.md) · [Download the offline demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [Agent skill](SKILL.md) · [Input format](docs/format.md)

An agent reads the manuscript and draws an original diagram. You can try palettes, panel backgrounds and connector styles directly in the browser. Circle the parts that need work, type a note beside each number and send the notes back to your agent. The next revision appears under the same figure number.

![Paper Figure Studio with an original RAG comparison, two revisions of Figure 2, and a component color wheel](docs/studio.png)

## Try it

Unzip the [demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) and open **index.html** in a desktop browser. Choose Figure 2 and switch between v1 and v2. The interface currently uses Chinese labels. The figures and captions can use other languages.

| Control | What to do |
| --- | --- |
| 配色 · Color | Choose a primary component with **设主色**, then select another component. Try the suggested hue, adjust lightness or paste a Color Hunt link under **整图色盘**. |
| 样式 · Style | Try panel outlines, numbered headings, straight or rounded corners. Original colors are shown on first open. |
| 底色 · Background | Set the canvas and panel backgrounds independently. |
| 批注 · Notes | Click, draw an ellipse or arrow, or sketch a route. Each mark has a numbered note. |
| 复制配色与批注 · Copy | Paste settings, version ID and image coordinates into your agent conversation. Nothing is sent automatically. |
| 下载 SVG / 导出批注 PNG | Save a clean vector or a marked image with comments. A PNG input supports annotation only. |

![An example review with numbered comments on the matrix and final aggregation step](docs/feedback.png)

## Start from your own paper

The recommended workflow uses an agent that can read files, write SVG or JSON, and run Node.js 20 or newer. Clone the project in your skills directory or point the agent at the local [SKILL.md](SKILL.md). For Codex, one installation option is

~~~sh
git clone https://github.com/cxw745/PaperFigureStudio.git "$HOME/.codex/skills/paper-figure-studio"
~~~

Start a new session in the manuscript workspace and attach the paper. A sample request follows.

> Use $paper-figure-studio on this paper. Read the method text, design an original overview, and give me the local review page. Keep the manuscript unchanged.

Your agent handles interpretation and creates an editable plan or SVG. The local viewer works offline. The agent you choose may use a remote model, so check its data handling before sharing private manuscripts.

### Run from the terminal

From a checkout of this repository, the following example uses no model, package installation or server.

~~~sh
node scripts/studio.mjs add examples/retrieval.json --paper RAG --figure 1 --label Retriever
node scripts/studio.mjs add examples/mixture-v1.json --figure 2 --label Mixtures --note "Definitions"
node scripts/studio.mjs add examples/mixture-v2.json --figure 2 --label Mixtures --note "Compare the aggregation order"
node scripts/studio.mjs list
~~~

Open **figures/index.html**. Refresh it after adding a version. Use the same `--out` folder for a single paper, the same `--figure` for a revision, and a different ID for a new figure. The page opens the most recently added version. The dropdown keeps older versions accessible. Repeating the latest identical submission has no effect.

For a quick extractive overview use a Markdown, UTF-8 text or TeX manuscript. PDF input additionally requires Python 3 with [pypdf](https://pypdf.readthedocs.io/) installed in the environment you choose.

~~~sh
node scripts/studio.mjs paper manuscript.md --paper "Study" --out study/figures
node scripts/studio.mjs paper paper.pdf --paper "Study" --out study/figures --figure 2
~~~

The standalone reader displays up to six sentences from the abstract or opening text. A scanned PDF needs OCR first. For a method diagram, use the agent workflow above or provide an authored plan. The command below checks the example's declared terms against the [RAG manuscript](https://arxiv.org/abs/2005.11401) before rendering.

~~~sh
node scripts/studio.mjs paper rag.pdf --plan examples/mixture-v2.json --paper RAG --out rag/figures --figure 2
~~~

## One folder per paper

~~~text
figures/
  index.html           open this page for every review
  catalog.js           figure numbers, version notes and dates
  versions/
    1/v001/
    2/v001/
    2/v002/            plan.json, figure.svg and snapshot.js
~~~

Keep the folder together. The page saves choices and notes per revision in browser storage when available. Export them before clearing data or switching devices. Moving the folder may change the browser's storage scope. Notes do not edit the source or travel with a copied folder. See [how to reuse a revision and prepare custom SVG inputs](docs/format.md).

<details>
<summary>See the style controls</summary>

![Panel styles, heading style and connector settings](docs/styles.png)
</details>

## Reproduce the browser test

With Python Playwright and Chromium available, run `python3 tests/browser.py` from the repository root. It uses the included example to check refresh, version isolation, styling, annotations and exports.

## Credits and license

- The example is our original diagram based on the **text and equations** of Lewis et al., [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401), NeurIPS 2020, §§2.1–2.2. We designed it without consulting the paper's figures. Three passages and three positions illustrate the operation order, not a reported experiment.
- [HKUSTDial / Supervisor-Skills, figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) informed our composition and review workflow. This optional skill provides design guidance. The diagram renderer and editor are implemented here. The upstream skill is separately licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) and is not bundled.
- The paper-inspired presets draw on the panel treatments in [AFlow, Fig. 3](https://arxiv.org/pdf/2410.10762#page=5), [Alpha-SQL, Fig. 3](https://arxiv.org/pdf/2502.17248#page=4), [DCFA, Fig. 2](https://aclanthology.org/2026.emnlp-main.1887/) and [EDGE, Fig. 2](https://aclanthology.org/2026.findings-emnlp.387/). They are interpretations, not official conference templates. Color references include [Color Hunt](https://colorhunt.co/), the [Sessions color wheel](https://www.sessions.edu/color-calculator/) and [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- [MIT](LICENSE) covers the original code and documentation. Third-party publications, inputs and optional tools retain their own terms.
