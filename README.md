# Paper Figure Studio

**An agent skill draws your paper figures. A local browser editor lets you review and revise them.**

[中文使用说明](README.zh-CN.md) · [Download the offline demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [Agent skill](SKILL.md) · [Input format](docs/format.md)

## Attach your paper and paste this into your agent

Use an agent with file access and a terminal. Your agent handles setup and drawing. You only need to open the review page.

~~~text
Use https://github.com/cxw745/PaperFigureStudio with the attached paper.
Reuse a local copy or clone the repository into a new tools directory.
Read SKILL.md and run the workflow for me. Design an original English
method overview from the paper's text and equations. Verify it against
the paper, generate the editable figure and open figures/index.html.
Give me a link to that page. Keep the manuscript unchanged and do not
upload the paper or figures. Add future revisions to the same figure ID.
~~~

The agent must be able to access the repository or a local copy. The viewer runs offline. Check the agent provider's data policy before attaching a confidential paper.

## One SVG, two palettes

The demo walks through scaled dot-product attention from [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762), §3.2.1, Equation 1. We used a two-dimensional query and three key–value pairs to make every number checkable. Try **Colors → Figure palettes → Papers → DCFA · Pine**. The geometry, text and numbers stay fixed.

![The same worked attention example in the original colors and in blue, rust and green](docs/color.png)

[Open the exported SVG](docs/attention.svg) · [Inspect the inputs](examples/attention-v2.json) · [Read the original paper](https://papers.nips.cc/paper/7181-attention-is-all-you-need)

## Before and after

The first draft describes the three steps. In the revision, follow one row from its key score to its softmax weight and then to the value it scales. The renderer computes the output before rounding it for display.

![Two revisions of scaled dot-product attention, from a verbal outline to a numerical example](docs/compare.png)

[Download the offline demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip), unzip it and open **index.html**. Select **Figure 2 → Before & after**. Choose **Versions** to compare adjacent drafts or **Original vs. styled** to check your edits against the original for this version.

The interface and example figures open in English. Select **中文** in the top bar to switch languages. The viewer remembers your choice. It only switches figure text when the author supplies a translation.

## Review a figure

![Paper Figure Studio displaying the Transformer example, two revisions of Figure 2 and a component color wheel](docs/studio.png)

| Control | What to do |
| --- | --- |
| Colors | Choose **Set base**, then select another component. Try a suggested hue or paste a Color Hunt link under **Figure palettes**. |
| Style | Try panel outlines, numbered headings and square or rounded corners. |
| Background | Set the canvas and panel backgrounds independently. |
| Notes | Circle a region, place a pin or draw an arrow. Each mark has a numbered note. |
| Copy settings & notes | Paste the settings, version and image coordinates into your agent chat. Nothing is sent automatically. |
| Save SVG / Export PNG | Save a clean vector or a marked image with comments. PNG inputs support annotation only. |

![A reviewer marks the query and the largest attention weight](docs/feedback.png)

After clicking **Copy settings & notes**, paste the result after this instruction.

~~~text
Apply the following notes to the editable source. Keep the parts I did
not mark. Append a revision under the same figure ID, summarize the
changes and give me the same review link for a before-and-after check.
~~~

<details>
<summary>See the style controls</summary>

![Panel styles, heading style and connector settings](docs/styles.png)
</details>

## Agent reference

Start with [SKILL.md](SKILL.md) and the [editable input format](docs/format.md). The agent reads the paper and creates the drawing plan or SVG. Node.js 20+ renders the figure and maintains the review folder.

<details>
<summary>Optional installation, commands and workspace layout</summary>

For repeated use with Codex, the agent can install the skill once with the user's permission.

~~~sh
git clone https://github.com/cxw745/PaperFigureStudio.git "$HOME/.codex/skills/paper-figure-studio"
~~~

### Run from the terminal

From a checkout of this repository, the following example uses no model, package installation or server.

~~~sh
node scripts/studio.mjs add examples/transformer.json --paper Transformer --figure 1 --label "Attention in the Transformer"
node scripts/studio.mjs add examples/attention-v1.json --figure 2 --label "Scaled dot-product attention" --note "Describe the three steps"
node scripts/studio.mjs add examples/attention-v2.json --figure 2 --note "Work through a numerical example"
node scripts/studio.mjs list
~~~

Open **figures/index.html**. Refresh it after adding a version. Use the same `--out` folder for a single paper, the same `--figure` for a revision, and a different ID for a new figure. The page opens the most recently added version. The dropdown keeps older versions accessible. Repeating the latest identical submission has no effect.

For a quick extractive overview use a Markdown, UTF-8 text or TeX manuscript. PDF input additionally requires Python 3 with [pypdf](https://pypdf.readthedocs.io/) installed in the environment you choose.

~~~sh
node scripts/studio.mjs paper manuscript.md --paper "Study" --out study/figures
node scripts/studio.mjs paper paper.pdf --paper "Study" --out study/figures --figure 2
~~~

The standalone reader displays up to six sentences from the abstract or opening text. A scanned PDF needs OCR first. For a method diagram, use the agent workflow above or provide an authored plan. The command below checks the example's declared terms against the [Transformer manuscript](https://arxiv.org/abs/1706.03762) before rendering.

~~~sh
node scripts/studio.mjs paper attention.pdf --plan examples/attention-v2.json --paper Transformer --out transformer/figures --figure 2
~~~

### One folder per paper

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

Upgrade an older gallery in place with `node scripts/studio.mjs upgrade --out figures`. This backs up the previous viewer and keeps the catalog, figure versions and browser storage keys.

### Reproduce the browser test

With Python Playwright and Chromium available, run `python3 tests/browser.py` from the repository root. It checks both languages, comparisons, refresh, version isolation, styling, annotations and exports.

</details>

## Credits and license

- **Demo paper** — Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser and Illia Polosukhin. [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762). Advances in Neural Information Processing Systems 30, 2017. Our original diagrams follow §§3.2.1 and 3.2.3. The numerical inputs are illustrative. We did not reproduce the authors' figures or model outputs.
- The [earlier RAG example](examples/mixture-v2.json) remains available. It uses the text and equations of Lewis et al., [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401), NeurIPS 2020, §§2.1–2.2.
- [HKUSTDial / Supervisor-Skills, figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) informed our composition and review workflow. This optional skill provides design guidance. The diagram renderer and editor are implemented here. The upstream skill is separately licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) and is not bundled.
- The paper-inspired presets draw on the panel treatments in [AFlow, Fig. 3](https://arxiv.org/pdf/2410.10762#page=5), [Alpha-SQL, Fig. 3](https://arxiv.org/pdf/2502.17248#page=4), [DCFA, Fig. 2](https://aclanthology.org/2026.emnlp-main.1887/) and [EDGE, Fig. 2](https://aclanthology.org/2026.findings-emnlp.387/). They are interpretations, not official conference templates. Color references include [Color Hunt](https://colorhunt.co/), the [Sessions color wheel](https://www.sessions.edu/color-calculator/) and [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- [MIT](LICENSE) covers the original code and documentation. Third-party publications, inputs and optional tools retain their own terms.
