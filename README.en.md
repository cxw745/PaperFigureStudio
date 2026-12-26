# Paper Figure Studio

[简体中文](README.md) · [Offline demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip) · [Agent skill](SKILL.md)

**Give your agent a paper. Adjust colors in the browser, mark local edits and compare revisions on one page.**

![LLaDA organized by training stage and by token position](docs/llada/compare-en.png)

## Attach your paper and paste this into your agent

~~~text
Use https://github.com/cxw745/PaperFigureStudio to illustrate the attached paper.
Reuse a local checkout or clone it into a separate tools folder. Read SKILL.md
and run the workflow for me. Start with figure-designer. Find relevant papers
for my venue and topic, inspect their method figures and captions, and briefly
cite the figures and design choices. Select as many as are useful.
Draw an original editable English SVG from my text and equations. Verify
the content and layout. Link figures/index.html and append future revisions
under the same figure ID. Leave the manuscript unchanged. Search using only
public topic keywords. Keep my manuscript and figures private.
~~~

Use an agent with file and terminal access. Include your target venue and topic if known. The agent handles research and drawing. The offline viewer needs no model or server. Check your agent provider’s data policy before attaching confidential work.

## One paper, two drawing workflows

For [Large Language Diffusion Models, NeurIPS 2025 Oral](https://neurips.cc/virtual/2025/oral/118609), the same agent simulated two requests. This is a design demonstration. Tokens and confidence bars are illustrative.

- **Draw directly from the paper.** Three rows show what gets masked in pretraining, instruction tuning and generation.
- **Inspect related figures first.** Training and generation sit side by side. In the right panel, the two short bars show which predictions get masked again. Follow the middle columns as “sea looks” becomes “sky is”.

[Figure sources and reproduction commands](examples/llada/README.md) · [Drawing code](examples/llada/draw.mjs)

## Review a draft

Extract the [demo](https://github.com/cxw745/PaperFigureStudio/releases/latest/download/figure-demo.zip), open **index.html** and select **English** at the top. The viewer starts in Chinese and remembers your choice. Figure text switches when a translation is supplied.

![Editor and component color wheel](docs/llada/studio-en.png)

- **Colors** starts from the authored palette. Set a base, select a component and try suggested hues. Adjust saturation, lightness, transparency and text color or paste a Color Hunt link.
- **Style** and **Background** change panel outlines, headings, connector bends and fills where the SVG provides bindings.
- **Notes** attaches numbered instructions to marks. Copy the settings and coordinates to your agent or export an annotated PNG. Save SVG keeps the styling without the notes.
- **Before & after** compares adjacent versions or your styling against the original. Refresh after the agent appends a revision.

![Two notes on a generation example](docs/llada/feedback-en.png)

~~~text
Apply these settings and numbered notes to the editable source. Keep everything
else intact. Append a revision under the same figure ID, summarize the changes
and give me the same review link.
~~~

<details>
<summary>Compare palettes on the same revision</summary>

![Original and Iris palettes](docs/llada/color-en.png)
</details>

Read [SKILL.md](SKILL.md) and the [input format](docs/format.md) for setup. Generating the page requires Node.js 20+. PDF text checks also need Python and pypdf. The standalone `paper FILE` command extracts passages. The agent authors the method drawing. PNG inputs support annotation only. Keep the figures folder together and export browser notes before moving devices or clearing storage.

[Credits and license](README.md#来源与许可)
