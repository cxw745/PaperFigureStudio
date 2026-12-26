# Paired drawings in one revision

Use this manifest for a new figure. Paths resolve relative to the manifest. Supply a different editable drawing on each side. The first pair is the text-only draft and its refinement, the second the academic pair. Each remaining pair needs the URL of its inspected website reference.

~~~json
{
  "pairs": [
    {"draft":"direct/direct.json","refined":"direct/refined.json"},
    {"draft":"designed/academic.json","refined":"designed/refined/academic.json"},
    {"draft":"designed/style-a.json","refined":"designed/refined/style-a.json","reference":"https://muuuuu.org/zh/industry/sports/25541.html"},
    {"draft":"designed/style-b.json","refined":"designed/funtech/refined.json","reference":"https://muuuuu.org/zh/color/black/25518.html"}
  ]
}
~~~

Use the real references for the current manuscript. Rebuild the example with `node scripts/studio.mjs batch examples/omac/pairs.json --out figures --paper OMAC --figure 1`. The default is three designed slots plus the direct slot, each with two stages. Arrows visit the slots in order. Toggle the stage without changing the slot. The comparison dialog opens at that pair. The direct draft alone is the text-only control. Keep each source’s independent notes, styles and exports.

## Further requests

- For another style, check `list` and the design log, find a new site and prepare just one new pair. Use a manifest with `"mode":"styles"` and a `pairs` array containing only new draft/refined/reference objects. Use the same batch command. The default for this mode is one new pair. Pass `--count N` for N new styles. This adds 2N drawings in one revision and preserves the prior rounds. The offline count button prepares these instructions.
- For local edits, use the UID in copied feedback or the matching entry in catalog.js. Run `node scripts/studio.mjs add revised.json --from UID --figure 1 --out figures --label "Revised example" --note "Align labels"`. This adds a single drawing. Compare it to the selected source with Versions.

## Single-stage sets for explicit requests and older examples

Use one manifest per round. A reference such as `academic.json` is an ordinary [drawing plan](format.md) with a title and optional `zh.label` and `zh.note` for the viewer. Filenames are relative to the manifest.

~~~json
{
  "variants": ["academic.json", "style-a.json", "style-b.json"],
  "control": "direct.json"
}
~~~

In this format the control is optional. It appears first in the carousel and is excluded from the CLI count. The first plan in variants is the academic source. Give every plan a distinct title or note. Use a new folder for a new manuscript.

~~~sh
node scripts/studio.mjs list --out figures
node scripts/studio.mjs batch set.json --paper "Short title" --figure 1 --out figures
~~~

For ten drawings, provide exactly ten files in the variants array and pass `--count 10`. Any positive integer is accepted. The default is three. Run the batch command once per revision. The command validates the plans before publishing them under one version. It never draws missing alternatives or uploads material.

Open figures/index.html. Switch variants with the arrows or the left and right arrow keys. Use the version selector for earlier rounds. Each drawing has separate notes, styles and exports. Compare the active variant to the direct control if supplied, or to the original. The count selector creates instructions for your agent. Changing it cannot change how many finished drawings are already stored.

When moving an existing gallery to the new viewer, run `node scripts/studio.mjs upgrade --out figures` first. Keep the whole folder together.
