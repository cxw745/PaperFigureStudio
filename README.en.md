# Paper Figure Studio

[简体中文](README.md) · [Agent skill](SKILL.md) · [Example files and commands](examples/omac/README.md#rebuild)

[CC BY-NC-SA 4.0](LICENSE) · Noncommercial use · [Request a commercial license](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)

**One paper, one review page.** Browse four designs with the arrow keys. Each has two layouts, Style 1 and Style 2. The agent draws the figures. Local scripts manage revisions, styling, annotations and export.

## First use · attach a paper and paste this into your agent

~~~text
Download or reuse https://github.com/cxw745/PaperFigureStudio.
Follow the root SKILL.md to draw an English method overview for the attached paper and send me the review link.
~~~

## Four designs in two styles

**GPT-6.3 Astra with Medium reasoning in Codex** drew these eight illustrations of [OMAC, an ICML 2026 Oral](https://icml.cc/virtual/2026/oral/71174). Click any drawing to view its SVG.

| Design | Style 1 | Style 2 |
| --- | --- | --- |
| Direct | ![Direct 1](examples/omac/direct/direct-studio.svg) | ![Direct 2](examples/omac/direct/refined.svg) |
| Academic | ![Academic 1](examples/omac/designed/academic.svg) | ![Academic 2](examples/omac/designed/refined/academic.svg) |
| Fitlab | ![Fitlab 1](examples/omac/designed/style-a.svg) | ![Fitlab 2](examples/omac/designed/refined/style-a.svg) |
| Funtech | ![Funtech 1](examples/omac/designed/style-b.svg) | ![Funtech 2](examples/omac/designed/funtech/refined.svg) |

Our pick is the academic design in Style 2. Style 1 saves space with a return arrow. Style 2 gives D a separate row so readers can follow its evaluation before the team ranks all four prompts again.

[Download the editable PowerPoint example (Academic, Style 2)](examples/omac/OMAC-academic-style-2.pptx?raw=true) · [Offline review package](https://github.com/cxw745/PaperFigureStudio/releases/latest)

## Other ways to use the skill

Provide a PDF, LaTeX source or public paper link. Use an agent with file, terminal and web access. For results plots, include the data and metric definitions.

<details>
<summary>Optional installation for future Codex projects</summary>

~~~text
Use $skill-installer to install the root of https://github.com/cxw745/PaperFigureStudio as paper-figure-studio. Preserve existing installations.
~~~

Next time, attach your paper and send `$paper-figure-studio Draw an English method overview for this paper.`

</details>

### After choosing a drawing

- **One revision**. Mark an area, add a note, copy the feedback into chat and ask the agent to change only that selection. Keep the original and append one drawing.
- **Another style**. Choose 1 under **Next round** and copy the request to the agent. Each fresh website reference adds one draft and one refinement.
- **Final files**. Ask for SVG, vector PDF and PNG without annotations. Attach your downloaded SVG if you adjusted the colors.

The browser saves notes locally. Paste them into chat to share them. Refresh the same page after revisions. If the agent runs remotely, ask for the entire `figures/` directory as a ZIP. Extract it and open `index.html`.

## One revision, four pairs

All eight drawings used **GPT-6.3 Astra with Medium reasoning**. The direct and academic drafts started in independent Codex contexts with text from all 29 pages of [OMAC v5](https://arxiv.org/abs/2505.11765v5), including equations and appendices. We excluded the paper’s figures, internal labels and captions. The viewer has no model dependency.

| Style 1 | Design input | Layout change in Style 2 |
| --- | --- | --- |
| [Direct](examples/omac/direct/direct-studio.svg) | Manuscript text only | [Track individual prompts](examples/omac/direct/refined.svg) |
| [Academic](examples/omac/designed/academic.svg) | figure-designer and two ICML 2025 references | [Show D in its own trial](examples/omac/designed/refined/academic.svg) |
| [Fitlab](examples/omac/designed/style-a.svg) | [Split layout](https://muuuuu.org/zh/industry/sports/25541.html) | [Show D joining the pool](examples/omac/designed/refined/style-a.svg) |
| [Funtech](examples/omac/designed/style-b.svg) | [Central grouping](https://muuuuu.org/zh/color/black/25518.html) | [Trace the return to evaluation](examples/omac/designed/funtech/refined.svg) |

Both website treatments started from the saved academic draft. Only the initial direct drawing is an unassisted control. Prompts and ranks are schematic. One example illustrates design choices and cannot establish an average effect. [Sources and commands](examples/omac/README.md).

## Review

![Selecting prompt D and adding a note](docs/omac/annotate-en.png)

Open **figures/index.html** and select **English** at the top. The viewer starts in Chinese. Drawings stay in their original language unless a translation is supplied.

- Use **← / →** across four slots. Toggle the style at the same position or browse all four pairs under **Compare**.
- Under **Next round**, choose a number of additional styles. Each new website reference adds a draft and refinement. Copy the request to the agent. Feedback on a selection adds only one edited drawing and preserves its parent for comparison.
- **Copy notes** includes the drawing ID, coordinates and your comments. Color requests typed into a note are preserved. Palette and styling settings stay in the browser and in the downloaded SVG.
- Save an unmarked SVG or an annotated PNG. Keep the whole folder together. Refresh after adding a revision.

Node.js 20+ is required to build the gallery. See [variant sets](docs/variants.md), [input format](docs/format.md), [visual design](references/visual-design.md), [web references](references/web-variants.md) and [credits and license](README.md#来源与许可).

## Comparison screenshots

![Direct](docs/omac/compare-1.png)
![Academic](docs/omac/compare-2.png)
![Fitlab](docs/omac/compare-3.png)
![Funtech](docs/omac/compare-4.png)

## Five illustrated tips (Chinese)

| Style 1 | Style 2 | Choosing a design |
| --- | --- | --- |
| ![Style 1](docs/omac/guide/01.png) | ![Style 2](docs/omac/guide/02.png) | ![Comparison](docs/omac/guide/03.png) |

| Adding a note | Getting started |
| --- | --- |
| ![Notes](docs/omac/guide/04.png) | ![Prompt](docs/omac/guide/05.png) |

## License and attribution

© 2026 cxw745. Starting with v0.5.0, [CC BY-NC-SA 4.0](LICENSE) covers all repository material owned by the project author, including code, scripts, skill instructions, documentation, templates and original examples. Versions previously distributed under MIT retain their original permissions.

- Use, copy and adapt for noncommercial purposes. When sharing, credit the author, preserve notices, link to the project and license, and indicate changes.
- When sharing adaptations, license your contributions under the same license, a later version with the same license elements or an officially compatible license. Private edits do not need to be published.
- For commercial use, [contact cxw745](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request) for separate written permission before proceeding. Issues are public. Omit confidential information. A request alone does not grant permission.
- Using the tool alone does not place independent papers or figures under this license. The terms still apply to covered examples, templates or viewer code you reuse or adapt.

Example credit — [Paper Figure Studio](https://github.com/cxw745/PaperFigureStudio) © 2026 cxw745, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Layout and colors modified.

The external [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) by Yuyu Luo and contributors is separately licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) and is not bundled. Third-party materials retain their respective terms.
