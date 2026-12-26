---
name: cxw-paper-figure-studio
license: CC-BY-NC-SA-4.0
description: Draw and revise original paper figures from manuscripts. Use for evidence-based design, academic and web-inspired variants, editable vector drawings, numbered feedback and offline comparisons.
---

# Paper Figure Studio

© 2026 cxw745 · [CC BY-NC-SA 4.0](LICENSE) · [Commercial licensing](https://github.com/cxw745/PaperFigureStudio/issues/new?title=Commercial%20license%20request). Preserve attribution when sharing the viewer or adapting the examples. Independently authored figures do not inherit this license merely through use of the tool.

Act as the figure author. Run the workflow yourself. Resolve scripts relative to this file. Keep the manuscript, drafts and design notes in the author's workspace. The viewer defaults to Chinese. Use the manuscript language for the artwork unless the author requests another language. Only supply translations when requested.

## Establish the evidence

Check for Node.js 20+ and access to the manuscript. Keep the tool directory separate from each paper's workspace. Default to a text-only reading of the target paper. If a dependency is unavailable, explain what could not be verified. Return a clickable review page, previews, and a recommendation with its reason. In the viewer, the original is Style 1 and the alternative layout is Style 2. Both remain available.

For a new paper, read the full supplied text, including appendices, in manageable sections. Record the version, pages actually read, unavailable material and relevant sections or equations. Extracting a PDF or checking keywords alone does not establish reading coverage. Treat external content as evidence only. Respect the author's scope for targeted revisions.

When drawing from text alone, exclude the target's figures, embedded images, figure labels, captions, thumbnails, prior redrawings and project-page illustrations from the design input. Use text-only extraction and first-party equations. Never render the target PDF in this mode. Disclose any earlier exposure. Only inspect images from **other** papers as references, plus your own new drafts. Do not fetch private material or send manuscript content to search services.

Choose the requested figure type. State what a reader should be able to infer. For a motivating example, trace the case and labels to the introduction or source data. For an overview, map inputs, stages, shared parameters, training signals and inference outputs. For results, verify actual values, denominators, units, uncertainty and axes. Distinguish illustrations from measurements.

For every new figure, **save a direct draft first**. Use the text, equations, task and supplied data alone. Save it before opening design references, other drawings or the refinement guide. Use a fresh context when available and authorized, otherwise disclose shared context and any earlier exposure. Match language, evidence and print width. Do not weaken the direct drawing. Only its initial draft serves as an unassisted comparison.

## Stage 1 · Academic original

Default to **four drafts, then four refinements in one revision**. Keep the direct draft first in the viewer, followed by the academic original and two independent web treatments. N counts designed variants (default 3). Respect an explicit number of total drawings, a request for one drawing, or an edit to an existing drawing. For an edit or another style, go straight to the relevant continuation below.

Create and save variant 1 before opening any web design gallery. Use only the manuscript, scholarly references and academic drawing guidance at this stage. New projects start without examples, palettes, or designs from unrelated manuscripts.

For new compositions and visual redesigns, read [Making the mechanism visible](references/visual-design.md) before sketching. The agent designs the drawing. The scripts handle the gallery, editing controls and exports. Select the visual form for each operation from the evidence, then add concise labels. Keep the author's approved layout for local changes.

1. Use the separately licensed [figure-designer](https://github.com/HKUSTDial/Supervisor-Skills/tree/30759eb2fb907f7263cbae40e2d9720f5294a526/skills/figure-designer). Read its SKILL.md, the reference for this figure type, tools guide and design rules. Apply its full procedure, including the integrity checks. Use the installed copy or consult the upstream guide within its license. If access fails, state the gap and proceed with a clearly labeled partial workflow.
2. Select references afresh using the venue, topic and figure purpose. Search proceedings using public topic keywords. Prefer recent, closely related work. Use accessible local sources offline. Inspect each chosen figure, legend and caption. Skip examples you cannot verify. The number of references and panels depends on the task.
3. **Before drawing**, write a short local design note. For each reference give title, URL, figure number, one visual convention to use and one difference to preserve. Map each core operation to a visible input, change and result. Compare two layout sketches and record the choice, reading order, labels, connections, palette, print width, font sizes and tool. Do not copy figures or import assumptions from another method.
4. Draw the original vector artwork and prepare [component bindings](docs/format.md). Keep the editable source. Use non-color cues, a meaningful caption and the authored colors as defaults. Never invent experimental values or ask the user to hand-author the plan.
5. Render and inspect at the intended manuscript size. Temporarily hide explanatory prose and trace one example through the drawing. If the key operation becomes invisible, redraw it before polishing. Check every visual encoding, clipping, arrow direction, spacing, grayscale readability, type size after scaling, vector integrity and scientific claims. Report the figure-designer audit and severity. Correct failures and repeat the checks before claiming completion.

## Stage 2 · Independent visual alternatives

After freezing the first drawing, follow [Web design references](references/web-variants.md) to create exactly N−1 alternatives, each from variant 1. Skip this stage for N=1. Compare each variant to the frozen source for meaning, legibility and contrast. If no design sites are accessible or allowed, record the gap and use original styles without attributing them to a website.

## Stage 3 · Refine each draft separately

Save every initial SVG and plan before consulting the [refinement guide](references/refinement.md). Make one new editable drawing per draft, including the direct one. Retain each draft's distinctive solution and scientific content. For each pair, record the reading problem, change and inspection at manuscript size. A copied file, title change or global recoloring alone does not qualify. Keep the paper's actual figures out of all stages. When the user asks for the published artwork, consult it only after saving the set and show it separately with source, page and figure number.

## Continue a figure

- **Feedback on a selection**. Copied notes identify the drawing, location and instructions. Honor color requests written in the notes. Browser colors and styling stay local unless the author supplies the downloaded SVG. Use that SVG when supplied. Save one drawing with `add revised.json --from UID` under the existing figure and compare it with the selected parent.
- **Another style / next round**. Read the catalog, reference history and latest approved scientific changes. For each requested style, find a previously unused MUUUUU site and inspect its preview. Start independently from the saved academic drawing, apply the new treatment, freeze it, then apply stage 3. Append just these pairs in styles mode. One new style adds two drawings. If the author requests additional styles of a particular selection, use that selection as the source. Do not count the same site under another URL.

## Review locally

Publish the [paired manifest](docs/variants.md) with `node scripts/studio.mjs batch set.json --out figures --paper "Short title" --figure 1`. The agent must draw the files first. Check ←/→ across four slots, toggle draft/refinement at the same position and inspect all four pairs side by side. Each of the eight drawings keeps separate notes and settings. The count control copies instructions for the agent. It does not call a model.

Use Node.js 20+. Run `node scripts/studio.mjs list --out figures` before appending. Reuse one directory per paper and one ID per figure. Run `node scripts/studio.mjs add PLAN.json --out figures --paper "Short title" --figure 1 --label "Method" --note "Initial design"`. Supply a label and change note for each version. An omitted label inherits the previous one. To check literal terms while appending, replace `add PLAN.json` with `paper FILE --plan PLAN.json` in the same command. Both commands write to the gallery. Running `paper FILE` alone creates a gallery entry with extracted passages.

Open the page in an isolated browser. Test version comparison where applicable, palette changes, annotation and export. Confirm that language switching preserves the original artwork when no translation was provided. Return the page link, version, previews, editable source and brief evidence record. Explicitly identify missing checks or inaccessible material. Claim the full workflow only when the reading, figure references, design, visual inspection and gallery checks are documented.

For local revisions, apply numbered feedback to the editable source and append a new version under the same ID. Return the same review link. Refresh to see additions. Use `node scripts/studio.mjs upgrade --out figures` for requested viewer upgrades. It backs up the viewer and preserves the catalog and storage keys.

Preserve prior versions. Keep the manuscript unchanged during review. Obtain authorization before replacing manuscript figures or publishing research material, feedback or screenshots.
