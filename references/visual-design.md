# Making the mechanism visible

Use this guide after selecting references and before drawing. The paper determines what to show. The examples below are choices, not a fixed set of panels, icons or chart types.

## Choose what the reader will see

Write one sentence describing the change a reader should be able to trace. For each important operation, pair a specific input with the visible change it undergoes and the result the next operation receives. Mark what stays fixed. Use one concrete example across the figure when that helps the reader follow the change.

Sketch two plausible layouts at thumbnail size. Choose the one where the main difference is easiest to locate and a reader can follow the path with the fewest jumps. For a revision, keep approved geometry and change only the parts implicated by the feedback.

| Figure | Visual question | A useful starting point |
| --- | --- | --- |
| Motivating case | Where do otherwise similar cases diverge? | Draw shared history once, align the differing evidence and show the resulting decisions. Verify the example against the source. |
| Method overview | What information changes the decision? | Trace one input through the operation and its intermediate result. Show shared computation once. Distinguish training signals from inference inputs. |
| Results or mechanism analysis | Against which comparison does the conclusion hold? | Align matched conditions, scales and denominators. Use measured differences and uncertainty. Keep adverse cases visible. |

## Give each mark a meaning

Pick a representation from the operation, then add a short name. A reader should be able to point to the object an icon stands for, explain a difference in height or shade and identify where an arrow ends.

| What the method does | Draw | Avoid |
| --- | --- | --- |
| Reads documents, conversations, observations or actions | A recognizable source symbol beside a short excerpt or a sequence with a stable order | Repeating a document icon for all intermediate states |
| Allows or blocks interactions | An aligned visibility matrix, edges between actual positions or a highlighted neighborhood | A fabricated heatmap. A visibility mask encodes permission, not attention strength |
| Weights, ranks or selects | Bars aligned to candidates, a marked winner, a selection boundary or a surviving subset | Random bar heights, a trophy icon, or a label that just says “score” |
| Combines sources | Draw what enters the join, the operation and the outgoing representation | Blending arrows if the actual operation concatenates, selects or routes |
| Reuses information | One source, a branch at its midpoint and distinct destinations | Two identical modules that imply separate training or computation |
| Repeats an update | Keep item positions stable across steps, connect changed cells, carry unchanged items through | Repeating the entire diagram for every step or moving the same item to a new column |
| Makes a prediction | Show the selected item, assigned class or generated result close to the decision | A generic “Output” rectangle with no result |

For a diagram, illustrative values must be declared in the caption and internally consistent. Prefer ordinal marks where only an order is known. Never fabricate experimental values, pretend a schematic is a measured activation, or imply an extra input. Use plain words when a pictogram would introduce ambiguity. Avoid a quota of icons.

## Compose the figure

- Give the central operation enough room to show how it works. Use alignment and whitespace to group related objects. Use a border where the boundary has meaning. Avoid a grid of equally prominent text cards.
- Use a consistent visual form for the same object across stages. Give different operations distinct forms. Make the novel decision more prominent than routine preparation. If two icons could exchange places without changing the meaning, revise or remove them.
- Connect a named source and destination. Prefer a straight path, then a short elbow, with consistent corner radii. Align exits and entrances with the center of their objects. Route shared lines from the midpoint between branches. Keep arrows clear of text, unrelated edges and panel titles.
- Use a small, coordinated palette. Start from a single anchor color. Keep the page light, use dark type on pale fills and reserve a contrasting accent for the change the reader should notice. Pair colors with shape, symbols, line style or position. Keep related components in one editable color group.
- Place short labels next to their objects. Keep essential condition labels and units. Move explanations, example provenance, illustrative-value caveats and uncommon definitions into the caption. Add a key only for symbols a reader cannot decode in place. Do not duplicate obvious arrows or repeat the title in a footer.
- Keep the source palette on first open. Bind meaningful roles, backgrounds and applicable corners in the review page. Use that page for broad changes. Use numbered annotations for local routing, spacing, symbols and labels. Preserve earlier revisions.

## Inspect the drawing, not just the files

1. **Hide explanatory sentences.** Trace a specific input to its result. If the central operation disappears, replace the missing sentence with a visible change or a worked miniature. Keep the words needed to decode it.
2. **Check every mark.** Verify each arrow, highlighted position, bar order and unchanged item against the source. Distinguish repeated calls from separate models. Remove marks with no scientific meaning.
3. **Check at print width and in grayscale.** Verify the reading order, minimum type size, stroke contrast, endpoints, alignment and absence of overlap. Check that a quiet background still separates the relevant objects.
4. **Review the revision.** Compare with the prior version. State what a reader can now infer from the geometry, what remains schematic and any unresolved ambiguity. A valid SVG, attractive palette or passing browser test alone cannot establish visual quality.
