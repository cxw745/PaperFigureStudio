# Refining a paper figure

Apply after all drafts are saved. This is an original working guide based on the supplied 论文画图指南, pp. 1–15. Page 16 is blank. No third-party illustrations or document files are bundled. Choose the relevant checks for the figure type.

## Decide what must become visible

Write a one-sentence caption naming the takeaway. At a glance, which problem matters, what is missing in prior work, and what change or evidence does this figure show? Put the most important difference where the reader looks first. Check whether a reader can explain it without consulting the paper. Keep claims within the evidence.

For each saved drawing, record its source, strongest existing visual cue and one specific obstacle to understanding. Preserve that cue. Refine the reading order, geometry, representation or comparison first. Finish with color and type. Avoid forcing all variants into the same layout. For the direct variant use only its own draft, the evidence and this guide. Report any additional sources. Only the initial direct drawing is a text-only control.

## Choose the relevant form

| Figure | What the refined drawing should show |
| --- | --- |
| Motivation, pp. 1–4 | Show the observation and why it matters. Choose a matched failure and repair, an abstract contrast, one traceable example or a scope overview. Align the two sides by input and condition. Keep the cue that changes the prediction visible. A single example does not establish prevalence. |
| Method, pp. 4–7 | List inputs, named modules, operations, intermediate states, outputs and training signals. Pick a flow, parallel comparison, layers or a loop. Put the novel operation where the change occurs. Match the manuscript terminology. Show the same object consistently across stages. Distinguish shared parameters, frozen targets, training and inference. |
| Survey or benchmark, pp. 5–9 | Align the taxonomy with the actual chapters or tasks. For a benchmark, show relevant data construction, coverage, metrics, evaluated systems and findings. Use a comparison matrix for categorical properties, text and units for quantities. Separate unsupported, unknown and absent. Only plot breadth versus depth if both have a definition and data. |
| Main results, pp. 9–11 | Group comparable backbones, settings, benchmarks and metrics. Identify the proposed method without implying it wins. State metric direction, comparator, ties and missing values. Use one clear ranking key such as bold best and underlined second. Explain any color scale, symbols and signed changes. Adjust spacing before adding fields. Include uncertainty only when supported. |
| Analysis, pp. 11–12 | Choose curves for ordered changes, bars for grouped quantities, scatter for relationships, heatmaps for matrices, radar only for comparable normalized axes. Include units and labels. Directly label informative changes. For shaded uncertainty state the statistic and sample basis. Use actual data and plotting code. |

## Transfer conventions, not artwork

- Agentic Reasoning examples use section grouping and distinct paths for shared inference and feedback. WAPITI aligns alternatives and uses a short local key. Language in the Flow of Time separates input modalities and aligns competing treatments. Reuse these ideas only when the method has those relationships.
- V-IRL uses a loop for revision and interaction. The reasoning-boundary example uses objects to encode states. Mem-Gallery organizes a benchmark around its actual evidence. Avoid adding implied components or outcomes.
- Start with three to five muted functional colors when useful. Use darker labels on pale backgrounds. Reuse hue by role and add shapes, markers or line patterns. Distinguish data flow, feedback, supervision and construction lines. Use short centered connectors with few bends. Give a small legend only for recurring ambiguous marks. Label simple cases in place.
- Use aligned vector symbols with a consistent visual weight. Draw an intermediate state, operator or concrete example in place of a sentence. Use optional depth cues only to convey real hierarchy. Keep sufficient white space, remove decorative frames and test at grayscale print size.

## Tools and handoff, pp. 12–15

Palette resources include ColorKit, ColorBrewer, SciVisColor and Adobe Color. Check accessibility and print suitability. Draw original icons or verify exact asset licensing and required attribution for Flaticon, iconfont, The Noun Project and BioRender. Check rights separately for publication and repository reuse. Keep editable SVG and a print PDF. Tools such as diagrams.net, ProcessOn, Lucidchart, PowerPoint and Visio may help with alignment. Plot from data with Matplotlib, Seaborn or ProPlot where appropriate. Treat AI sketches as optional composition aids. Verify and redraw scientific content. Never upload an unpublished manuscript or contact external services without permission.

For each pair, compare at the same column width. Inspect the figure without explanatory text, in grayscale and with the final caption. Confirm identical sample IDs, units, branch directions, labels and numerical evidence where applicable. Resolve or disclose clipping, ambiguous arrows, color-only distinctions and unsupported claims. Save a separate SVG, plan and preview for each side, along with the change and reason. Keep original paper artwork separate from both.
