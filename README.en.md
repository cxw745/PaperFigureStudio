# Paper Figure Studio

[简体中文](README.md) · [Agent skill](SKILL.md) · [Example files and commands](examples/omac/README.md#rebuild)

[CC BY-NC-SA 4.0](LICENSE) · Noncommercial use · [Request a commercial license](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request)

**One paper, one review page.** Browse four drafts with the arrow keys and toggle their four refinements at the same position. The agent draws the figures. Local scripts manage revisions, styling, annotations and export.

**Drawing model: GPT-6.3 Astra with Medium reasoning in Codex.** This example illustrates [OMAC, an ICML 2026 Oral](https://icml.cc/virtual/2026/oral/71174). The first Fitlab drawing shows three trials in parallel. The revision shows a shared team evaluation and how a new prompt D enters the next round.

![OMAC Fitlab design before and after refinement](docs/omac/pair-en.png)

## First use · attach a paper and paste this into your agent

Attach a PDF, LaTeX source or public paper link. Use an agent with file, terminal and web access. The agent can handle setup and drawing in the same conversation.

~~~text
Use https://github.com/cxw745/PaperFigureStudio to draw an English method
overview for the paper I provided. Handle setup, drawing, checks and delivery.

Check for Node.js 20+ and an existing copy with paired review support.
Reuse it if available. Otherwise download the repository to a separate
tool folder. Preserve existing files and follow the root SKILL.md.
Read the full text, equations and appendices. Exclude this paper's figures,
internal figure labels and captions. Save a draft drawn from text alone.
Then consult the separate figure-designer skill and scholarly figures
matched to the venue and topic. Save the academic draft before visiting
MUUUUU. Choose two different sites and draw one alternative from the academic
draft for each site. Apply the refinement guide to each of the four drafts.

Show the key operation through one example. Check labels, connectors and
grayscale at print width. Keep editable SVG and JSON sources for all four
pairs in one review page. Open and verify it. Return a clickable link,
previews, your recommendation and why, sources and any missing checks.
Search by public topic only. Keep my paper unchanged and do not upload
the manuscript, drawings or results.
~~~

Optionally specify a venue or ask for a motivating example or results plot. For plots, supply the data and metric definitions. Check your agent’s data handling before attaching confidential work.

### Optional · install once for future Codex projects

~~~text
Use $skill-installer to install https://github.com/cxw745/PaperFigureStudio
for my Codex user across projects. The skill is at the repository root.
Use --repo cxw745/PaperFigureStudio --path . --name paper-figure-studio.
Check any existing install and preserve local changes. Verify Node.js 20+,
scripts/studio.mjs and docs/variants.md. Follow examples/omac/README.md
to build the demo in a separate folder. Confirm it shows four pairs,
then report the installation path and how to invoke it. Keep this local.
~~~

On the next turn, type `$` and select **paper-figure-studio**. Attach your manuscript and send this request.

~~~text
$paper-figure-studio Draw an English method overview for this paper. Create the default four pairs and open the review page.
~~~

Other agents can follow [SKILL.md](SKILL.md) directly. Packaging the local viewer requires Node.js 20+ and no npm packages or API key. The agent handles PDF reading, research and drawing. Use [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) separately under its license. Report if it is unavailable.

### After choosing a drawing

- **One revision**. Mark an area, add a note, copy the feedback into chat and ask the agent to change only that selection. Keep the original and append one drawing.
- **Another style**. Choose 1 under **Next round** and copy the request to the agent. Each fresh website reference adds one draft and one refinement.
- **Final files**. Ask for SVG, vector PDF and PNG without annotations. Attach your downloaded SVG if you adjusted the colors.

The browser saves notes locally. Paste them into chat to share them. Refresh the same page after revisions. If the agent runs remotely, ask for the entire `figures/` directory as a ZIP. Extract it and open `index.html`.

## One revision, four pairs

All eight drawings used **GPT-6.3 Astra with Medium reasoning**. The direct and academic drafts started in independent Codex contexts with text from all 29 pages of [OMAC v5](https://arxiv.org/abs/2505.11765v5), including equations and appendices. We excluded the paper’s figures, internal labels and captions. The viewer has no model dependency.

| Draft | Design input | Refinement |
| --- | --- | --- |
| [Direct](examples/omac/direct/direct-studio.svg) | Manuscript text only | [Track individual prompts](examples/omac/direct/refined.svg) |
| [Academic](examples/omac/designed/academic.svg) | figure-designer and two ICML 2025 references | [Show D in its own trial](examples/omac/designed/refined/academic.svg) |
| [Fitlab](examples/omac/designed/style-a.svg) | [Split layout](https://muuuuu.org/zh/industry/sports/25541.html) | [Show D joining the pool](examples/omac/designed/refined/style-a.svg) |
| [Funtech](examples/omac/designed/style-b.svg) | [Central grouping](https://muuuuu.org/zh/color/black/25518.html) | [Trace the return to evaluation](examples/omac/designed/funtech/refined.svg) |

Both website treatments started from the saved academic draft. Only the initial direct drawing is an unassisted control. Prompts and ranks are schematic. One example illustrates design choices and cannot establish an average effect. [Sources and commands](examples/omac/README.md).

## Review

![OMAC navigation and local editing controls](docs/omac/gallery-en.png)

Open **figures/index.html** and select **English** at the top. The viewer starts in Chinese. Drawings stay in their original language unless a translation is supplied.

- Use **← / →** across four slots. Toggle the stage at the same position or browse all four pairs under **Before & after**.
- Under **Next round**, choose a number of additional styles. Each new website reference adds a draft and refinement. Copy the request to the agent. Feedback on a selection adds only one edited drawing and preserves its parent for comparison.
- Adjust component colors, backgrounds and available connector styles. Circle a region, add a note and copy the settings and coordinates. Notes and styles are saved separately for each draft in the current browser. Export before changing devices.
- Save an unmarked SVG or an annotated PNG. Keep the whole folder together. Refresh after adding a revision.

Node.js 20+ is required to build the gallery. See [variant sets](docs/variants.md), [input format](docs/format.md), [visual design](references/visual-design.md), [web references](references/web-variants.md) and [credits and license](README.md#来源与许可).

## License and attribution

© 2026 cxw745. Starting with v0.5.0, [CC BY-NC-SA 4.0](LICENSE) covers all repository material owned by the project author, including code, scripts, skill instructions, documentation, templates and original examples. Versions previously distributed under MIT retain their original permissions.

- Use, copy and adapt for noncommercial purposes. When sharing, credit the author, preserve notices, link to the project and license, and indicate changes.
- When sharing adaptations, license your contributions under the same license, a later version with the same license elements or an officially compatible license. Private edits do not need to be published.
- For commercial use, [contact cxw745](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request) for separate written permission before proceeding. Issues are public. Omit confidential information. A request alone does not grant permission.
- Using the tool alone does not place independent papers or figures under this license. The terms still apply to covered examples, templates or viewer code you reuse or adapt.

Example credit — [Paper Figure Studio](https://github.com/cxw745/PaperFigureStudio) © 2026 cxw745, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Layout and colors modified.

The external [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer) by Yuyu Luo and contributors is separately licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) and is not bundled. Third-party materials retain their respective terms.
