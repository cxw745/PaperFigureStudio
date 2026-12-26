# Editable inputs

## Diagram plans

Use UTF-8 JSON with a short `title` and one to six `nodes`. A node needs `name` and `detail`. It can specify its own six-digit `color`. Choose distinct role colors. Keep labels short and preview the output at the intended print width. The renderer wraps body text but cannot typeset arbitrary LaTeX.

- [Flow](../examples/retrieval.json) uses arrows to show ordered operations.
- [Attention](../examples/attention-v2.json) computes scaled dot-product attention for a two-dimensional query, three keys and three values. Use small numbers that fit the labels. When changing the inputs, check all captions and translations. The script recomputes the scores, weights and output, but it does not write new captions.
- [Map](../examples/mixture-v1.json) puts parallel explanations side by side.
- [Compare](../examples/mixture-v2.json) specifically contrasts two orders of aggregating a three-by-three probability grid. The grid is schematic. Use a custom SVG for other scientific comparisons.

Optional `sourceTerms` are literal phrases checked against the paper when using `paper FILE --plan PLAN`. A successful match cannot establish the correctness of the interpretation.

## Translated figures

The language menu switches the editor between English and Chinese. For authored plans you may add a `zh` object with a translated title, caption, full nodes array, optional version `label` and `note`, and any template-specific text. See [the bilingual grid example](../examples/mixture-v2.json). Keep roles in the same order and objects in the same positions so coordinates and styling remain meaningful. For a map or flow, increase `minLines` in the main plan if the two languages need different amounts of space. Without an authored translation the figure stays in its original language. Notes are never translated.

## A custom figure

For an architecture outside the templates, supply a trusted static SVG with a `viewBox`. Keep all assets inside the file. Use explicit hexadecimal `fill` and `stroke` attributes. Avoid scripts, external assets, fonts fetched over the network and embedded HTML. Store a JSON configuration next to it.

~~~json
{
  "svg": "method.svg",
  "width": 1200,
  "height": 600,
  "caption": "The encoder feeds the decision module.",
  "roles": [
    {"name":"Encoder","color":"#365a78","tones":{"#365a78":100,"#5e7b93":80}},
    {"name":"Decision","color":"#974d29"}
  ],
  "accent": 1,
  "presets": {"Indigo":["#315c83","#734e72"]},
  "panels": [
    {"name":"Encoder","role":0,"box":[5,5,175,190]},
    {"name":"Decision","role":1,"box":[220,5,175,190]}
  ],
  "elbows": [["M150 40H",150,40,200,40,200,130,3]]
}
~~~

Pass this configuration to `add`. Match the values to your own SVG.

For a bilingual custom drawing, put the English SVG in `svg`. Add a sibling object such as `"zh":{"svg":"method.zh.svg","label":"方法图","note":"更新箭头","caption":"编码器输出进入决策模块。","roleNames":["编码器","决策"],"panelNames":["编码器","决策"]}`. Both files need the same viewBox, geometry, bound colors and elbow prefixes. Supply names in the original order. The viewer starts in Chinese and falls back to the original file for untranslated figures. Both SVGs travel with the archived plan. See the [LLaDA example](../examples/llada/README.md).

- Width and height set annotation pixels. A role binds source colors to a semantic group. Each tone gives the percentage of the role color mixed with white. If omitted, it binds the base color at 100%. Use different source keys for groups that should be editable independently. An optional `originals` dictionary can override the starting hex of a specific source key.
- `accent` is the zero-based role index for emphasis. Use `textSelector` for outlined labels only when the selector excludes unrelated shapes. The default targets text and tspan.
- Optional panels use the SVG viewBox coordinate system. Each box contains x, y, width and height. Keep the background transparent so the controls can paint behind it. An optional `headerHeight` controls the title band. For title variants provide groups with IDs `review-plain`, `review-badges` and `review-lines`.
- Each optional elbow binds one orthogonal connector by a unique prefix of its path data. Supply the start, corner, end and normal radius in the path's local coordinates. The control replaces the path using those coordinates. Keep arrowheads separate.

## Version storage

The page loads a local script catalog and the selected snapshot. Keep the folder together and open workspaces only from trusted sources. A stable entry page supports direct file opening without a server. Each new version stores its own SVG and plan or a PNG, plus the browser snapshot. An identical submission with the same label and note as the latest revision is skipped. The catalog is replaced atomically after writing a revision. Use one writer at a time.

To build on an older version, copy the relevant version folder into your working area, edit the copy, then run `add` with the original figure ID. The new version is appended. The old version stays available. Browser drafts live separately in local storage. Back up decisions with the copy and export buttons before moving machines, switching browsers or clearing site data.

Use `node scripts/studio.mjs upgrade --out figures` to back up and update an older viewer in place. From the repository root, `python3 tests/browser.py` exercises browser controls, version storage and bilingual SVGs with Playwright and Chromium.
