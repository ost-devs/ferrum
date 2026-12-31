# ferrum-view: questions for the consultant

Open questions only (`docs/workflow/README.md` §3). Ids are stable and never reused. Entries raised before the crate's specification starts are read at its S0.

## Q200. Survivor rows whose `equivalent` was read as holding are killed by programs of the Opus 5.6 trial (`heights` 671, 672 and 674, `tooltip` 367)
- **Found.** These two rows are `survived` with an `equivalent` at 1d25c8cc, and `python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --cut 30 --min-ms 60000 --fixtures <file>` prints `killed 1` for each in the main tree:
  - `raw/heights-mutants.jsonl` row 671 (`mirrors/cm6/view/src/viewstate.ts:492`, `ViewState.ensureLineGaps`, F), by `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/heights-671.jsonl`: a reconfigure swaps one block replace of 5,000 for 264 adjacent ones of at most 19 with the same total height. `viewportLines` is refreshed only on a viewport, document or height change (`viewstate.ts:248`), so it still holds the old line, while `lineStructure` reads the new `stateDeco`. cm6 returns no gap and the mutant computes gaps. The row's `equivalent` says the two read one list, and its probe's 22 views hold no reconfigure.
  - `raw/tooltip-mutants.jsonl` row 367 (`mirrors/cm6/view/src/tooltip.ts:831`, `hoverTooltip`, T), by `docs/workflow/trials/opus-5-6/opus-5-6/fixtures/tooltip-367.jsonl` and, found apart, `docs/workflow/trials/opus-5-6/opus-5-5/fixtures/tooltip-367.jsonl`: with two hover sources, one showing a tooltip and one empty with `hideOn` or `hideOnChange`, the forced side gives the empty one a new array, and the host tooltip is made again. Opus 5.5's run reports one more `positioned` call on the shown tooltip's client view. The row's `equivalent` follows the new array only where every hover tooltip is empty.
- **Open because.** No run ordered in `docs/parity/ferrum-view/plan.md` "Runs ordered" writes these cases, and the row "S4, survivors" (b) no longer covers either row: a case is known.
- **Bears on it.** Without a fixture, a Ferrum that computes line gaps over a stale block line, or that calls `positioned` again while a hover tooltip is open, passes every check. The program of row 671 builds its effect as a `record` of a `StateEffect`'s members with the type `StateEffect.reconfigure`, since the chunk's interpreter has no op for a reconfigure of the whole configuration. The same program also kills rows 672 and 674 of `raw/heights-mutants.jsonl`, whose survival the same probe supports, and not row 673 (run in the main tree at 1d25c8cc). A deduction of both runs, not run: row 158 (`mirrors/cm6/view/src/tooltip.ts:338`) holds only where a rectangle's width is its right less its left; `design.md` was not in their tree.
- **Also** (the consultant, the method review before S5 call 8, 2026-12-30). `raw/view-mutants.jsonl` row 226 (`mirrors/cm6/view/src/editorview.ts:388`, `EditorView.updatePlugins`, T) is killed by the program F0434 that `oracle/cm6/view/gen-combo.ts` writes at `ORACLE_SEED_SALT` 1: a change dispatched after `destroy`, which leaves `this.plugins` empty, so that the forced side reads `this.plugins[found]` of a missing instance. The row's `equivalent` follows a live view. The run *Standing equivalents* of `docs/parity/ferrum-view/plan.md` "Runs ordered" adds the rows it kills here.
- **From *Standing equivalents*** (salts 1, 2 and 3, 600 programs a chunk; the programs in `docs/parity/ferrum-view/oracle/standing/`). `view`: row 226 alone, by S1.F0434, the program named in **Also** (`oracle/standing/view.jsonl`). `gutter`, `layer`, `decoration`, `motion`, `extension`, `heights`: none.
- **From the same run, `tooltip`** (`oracle/standing/tooltip.jsonl`). Two rows are killed whose `equivalent` says that the difference lies only in code disposed `DROP`:
  - row 75 (`mirrors/cm6/view/src/tooltip.ts:221`, `tooltipPlugin.update`, L), by S1.F0540; its `equivalent` names `madeAbsolute` and the CSS `position` modes;
  - row 80 (`mirrors/cm6/view/src/tooltip.ts:227`, `tooltipPlugin.update`, T), by S2.F0666, which configures `tooltips({parent})` in a reconfiguration, the case its `equivalent` names.

  Whether the output that differs in each holds anything Ferrum reproduces has not been read. Rows 367 and 418, run again alone on S1.F0697, survive it (that program is M135's, `docs/workflow/questions.md`); row 367 is killed by the programs of **Found**.
- **From the same run, `render` and `input`** (`render`: none of 83 rows; `input`, 1,200 programs: 17 of 84 rows, in `oracle/standing/input.jsonl`, each killed again three times and compared here with the run without a mutant, which gives the recorded output). By what differs in the output:
  - **Two rows whose `equivalent` says that no output differs.** Row 635 (`mirrors/cm6/view/src/input.ts:690`, `basicMouseSelection`, R), by S1.F1237 on the mac platform, a press and drag with `ctrlKey` over a selection of several ranges: the ranges of the selection after it and one more transaction. The `equivalent` says that the forced side leaves the condition false when `multiple` is false; the forced side is `type == 1` without `multiple`, so a press with no modifier for several ranges reaches `removeRangeAround`. Row 293 (`input.ts:104`, `InputState.constructor`, F), by S1.F1440 on the `ios` platform: `inputState.compositionPendingChange` stays true and the `userEvent` of a later transaction is "input.type.compose" for "input.type".
  - **Two rows of `applyDOMChangeInner`** whose `equivalent` names code disposed `DROP`. Row 3 (`mirrors/cm6/view/src/domchange.ts:185`, L), by S1.F1431 on the `ios` platform: the document and the selection. Row 34 (`domchange.ts:201`, L), by S1.F1602 on the `android` platform with `page.editContextOff`: the order and number of the calls of the program's input handlers.
  - **Seven rows of `EditContextManager.constructor`** (`android` platform) that change the document, the selection, the composition's state or a `userEvent`, their `equivalent` naming the context's window (`mirrors/cm6/view/src/domobserver.ts:588` and `:593-594`) or the missed `compositionend` (`:624`): 160 by S1.F1577 (selection), 164 by S1.F1504 and 169 by S1.F1577 (document), 194 by S3.F1432, 196 and 198 by S1.F1508, 199 by S1.F1537 (composition state, `userEvent`; 199 the document too).
  - **Six rows of the same constructor** that change only the output's fields of the edit context itself (`context/composing`, `context/text`, `context/selection`): 158, 159 and 161 by S1.F1441, 226 by S1.F1461, 227 by S2.F1469, 228 by S1.F1577.
  - Not read: for the 15 rows that rest on a `DROP`, whether the program's output is one a fixture of Ferrum is compared on, or is another engine's (`design.md` §4.7).
- **Blocks.** The approval (S5 call 18), which needs the cases merged; decided by the first call after *Standing equivalents*, call 16 at the latest.
- **Raised by.** The orchestrator, from the trial's two runs, 2026-12-30.

## Q208. A line height given as a percentage reaches the pieces inside as another value in the browser than in design.md §5
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1391 (view.EditorView.mountStyles.B28), themes `.L {fontSize: 20px, lineHeight: 150%}`, `.m {fontSize: 10px}`, `.n {fontSize: 30px, lineHeight: 50%}`: the page gives line-height 30px on the line, 30px on `.m`, 15px on `.n`; F1390 and F1392 likewise.
  - docs/parity/ferrum-view/design.md §5.4: "A percentage, `auto`, and a color of the system stay as they are: their value is the layout's and the surface's"; for the three pieces that is 150%, 150% and 50%. A surface that takes 150% of the piece's own font size gives 15px on `.m`, where the page gives 30px.
- **Open because.** `design.md` §5.2 allows a length for `line-height`, a percentage among lengths, and `design.md` §5.4 makes one exception for `font-size` alone. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - CSS computes a percentage of line-height to a length on the element that declares it, and the length is inherited; every other property of `design.md` §5.2 that takes a percentage and is inherited is `text-indent`, whose percentage is of the containing block (deduction from CSS, not run).
  - No theme of the mirrored packages gives a percentage line height (grep of mirrors/cm6/*/src for lineHeight: 1.4, 1.2, "1.3"); applications' themes can.
  - The line height decides the height of a drawn line, so the height map's samples and every coordinate below it.
- **Blocks.** The tests of the resolver that read F1390 to F1392 (view.EditorView.mountStyles.B28), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q31, item view.cm6.052).

## Q209. A property inherited as `currentColor` has the inheriting piece's color in the browser and the declaring piece's in design.md §5
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1411 (view.EditorView.mountStyles.B29): `caretColor: "currentColor"` on a line colored rgb(211, 133, 52) and marks of other colors inside: the page gives each mark a caret-color equal to its own color, rgb(229, 213, 214) and rgb(111, 86, 163). F1413: `backgroundColor: "currentColor"` on the line and `inherit` on the marks: rgb(191, 128, 89) and rgb(86, 171, 109), the marks' own colors.
  - docs/parity/ferrum-view/design.md §5.4: "`currentColor` and `bolder` resolved" and "A property no declaration sets is the parent's when inherited" give rgb(211, 133, 52) and rgb(147, 7, 63) on every mark inside.
- **Open because.** `design.md` §5.4 says both that the value is resolved and that the parent's resolved style is what a child is resolved from, and does not speak of the keyword. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - `caret-color` is the one inherited property of `design.md` §5.2 besides `color` that takes a color; the others reach a child as `currentColor` only through `inherit`.
  - cm6's own case: `.cm-selectionHandle` has `backgroundColor: "currentColor"` and its `::before` `backgroundColor: "inherit"` (mirrors/cm6/view/src/theme.ts:148, :154); no rule colors the pseudo-element, so both readings give one color there.
  - The surface's caret is drawn with the `caret-color` of its place (`design.md` §5.4), so an application's `caretColor: "currentColor"` on the content shows the difference inside a colored token.
- **Blocks.** The tests of the resolver that read F1411 to F1415 (view.EditorView.mountStyles.B29), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q32, item view.cm6.052).

## Q210. White space of a line or mark that a theme sets to a collapsing value stays uncollapsed in cm6's editable content, by a property design.md §5 leaves out
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1426 to F1428 (view.EditorView.mountStyles.B34), editable content: `whiteSpace` `normal` and `initial` on a line or mark compute to `pre-wrap`, `pre-line` to `pre-wrap`, `nowrap` to `pre`. F1429 to F1431, the same themes with `EditorView.editable.of(false)`: `normal`, `pre-line`, `nowrap`. A widget (`contenteditable="false"`) keeps the declared values in both.
  - docs/parity/ferrum-view/design.md §5.2 leaves `-webkit-user-modify` out ("they ... set what its editing accepts") and lists `.cm-content[contenteditable=true]` among the four base-theme rules dropped; `design.md` §5.4 then gives `normal`, `pre-line` and `nowrap` as declared, in editable content too.
- **Open because.** The table that leaves the property out names its effect on editing and not this one on `white-space`. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - The rule is mirrors/cm6/view/src/theme.ts:72-74, `WebkitUserModify: "read-write-plaintext-only"`; no comment and no entry of mirrors/cm6/view/CHANGELOG.md explains it (grep for `plaintext`: none found).
  - That this property is what changes the value is a deduction from the two sets of fixtures, which differ by `contenteditable` alone, and from the base theme's one rule under that attribute; it was not run without the rule.
  - With `normal` as declared, runs of spaces in a line collapse in the drawing, and positions inside them have no place of their own; with `pre-wrap` each has its width.
  - cm6 reads the content's computed `white-space` to know whether lines wrap (mirrors/cm6/view/src/viewstate.ts:269, heightmap.ts:37-38).
  - No theme of the mirrored packages sets it on a line or a mark of the content; an application's theme can. What Firefox and Safari compute was not run.
- **Blocks.** The tests of the resolver that read F1426 to F1428 (view.EditorView.mountStyles.B34), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q33, item view.cm6.052).

## Q211. Two widths that a style `none` leaves standing in the browser are 0 in design.md §5
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1442 (view.EditorView.mountStyles.B30): `outline: "1px none red"` gives outline-width 1px. F1444: `borderLeftWidth: 4px` on a line of style `none`, `inherit` on a mark and on the mark inside it, whose style is `solid`: 0px, 0px, 4px.
  - docs/parity/ferrum-view/design.md §5.2: a border side's width is "a length, 0 while the side's style is `none`", and `outline-width`, `outline-style`, `outline-color` are "as a border's": 0px for the outline, and, with `inherit` the parent's value, 0px on the inner mark.
- **Open because.** `design.md` §5.2 states the width of a side by its style, not whether `inherit` reads the width declared or the 0. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - With style `none` nothing is drawn, so an outline width other than 0 is visible only where it is read or inherited; the inherited border width is drawn (4px against none).
  - The base theme gives the content `outline: "none"` (mirrors/cm6/view/src/theme.ts:70). No theme of the mirrored packages inherits a border or outline width (grep of mirrors/cm6/*/src for `inherit"`).
- **Blocks.** The tests of the resolver that read F1442 to F1445 (view.EditorView.mountStyles.B30), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q34, item view.cm6.052).

## Q212. Border and outline widths that are no whole number of pixels are other widths in the browser than in design.md §5
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1446 to F1448 (view.EditorView.mountStyles.B31): 1.2, 1.7, 0.3, 0.4 and 0.6px compute to 1px, 2.5px to 2px, 0.2em of 16px to 3px, 0.1em to 1px.
  - docs/parity/ferrum-view/design.md §5.2 and `design.md` §5.4 give the length declared: 1.2, 1.7, 0.3, 0.4, 0.6, 2.5, 3.2 and 1.6px.
- **Open because.** `design.md` §5 does not mention the rounding, nor the number of device pixels in a logical one that it turns on. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - The page has one device pixel per logical pixel; CSS rounds to device pixels, so on a denser screen 1.2px need not be 1px (deduction from CSS Backgrounds, not run here).
  - cm6's own values: the drawn caret and the drop caret, `borderLeft: "1.2px solid black"` with `marginLeft: "-0.6px"` (mirrors/cm6/view/src/theme.ts:136-137), and the snippet field, `"1.4px dotted #888"` (mirrors/cm6/autocomplete/src/theme.ts:86).
  - A border takes room in the layout, so the width of a mark with one changes the coordinates after it.
- **Blocks.** The tests of the resolver that read F1446 to F1448 (view.EditorView.mountStyles.B31), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q35, item view.cm6.052).

## Q213. Negative radii, tab sizes and background sizes are rejected by the browser and are not in design.md §5.1's list of numbers a property does not allow
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1461 to F1463 (view.EditorView.mountStyles.B32): a stronger theme's `borderTopLeftRadius: "-3px"`, `tabSize: "-2"` and `backgroundSize: "-7px 8px"` leave the weaker one's 7px, 3 and `7px 8px`.
  - docs/parity/ferrum-view/design.md §5.1 drops "a number its property does not allow (not finite; negative for a size, a padding, a border or outline width, a font size, a line height or a flex factor; ...)". Read as the full list, it keeps -3px and -2; whether `background-size` is "a size" it does not say.
- **Open because.** The sentence lists classes of properties and not every property of `design.md` §5.2. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - Other properties of `design.md` §5.2 with values CSS restricts, not run here: `text-decoration-thickness`, `flex-basis`.
  - No theme of the mirrored packages gives any of the three a negative value (grep of mirrors/cm6/*/src).
- **Blocks.** The tests of the resolver that read F1461 to F1463 (view.EditorView.mountStyles.B32), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q36, item view.cm6.052).

## Q214. What a `style` text gives when it ends inside a function is not said by design.md §5.5
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1563 and F1564 (view.EditorView.mountStyles.B33): `letter-spacing: 2px; color: rgb(1, 2, 3` gives rgb(1, 2, 3), `color: hsl(120, 50%, 50%` gives rgb(64, 191, 64): the page reads the end of the text as the closing parenthesis. F1565: `color: red; font-family: "a b` gives the family "a b".
  - docs/parity/ferrum-view/design.md §5.5: "declarations separated by `;` outside quotes and parentheses", and "A declaration it does not know is dropped alone, as a browser drops it": a reader that asks for the closing parenthesis drops the color and leaves the weaker rule's.
- **Open because.** `design.md` §5.5 says how a text is cut and not what an unclosed value is. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - CSS closes every open function and string at the end of the text (CSS Syntax).
  - cm6 writes no such text; one comes from an application's attributes, where a value cut short is a mistake a browser hides.
- **Blocks.** The tests of the resolver that read F1563 and F1564 (view.EditorView.mountStyles.B33), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q37, item view.cm6.052).

## Q215. Block elements isolate their text in the browser's look and not in design.md §5.4's default look
- **Found.**
  - docs/parity/ferrum-view/fixtures/render.jsonl F1651 and F1652 (view.EditorView.mountStyles.B35): the content, a line, and a `div` or `section` of a mark or a wrapper, with no `dir`, compute `unicode-bidi: isolate`; the mark keeps it under a theme's `display: inline`, and an inner mark takes it with `unicodeBidi: "inherit"`. F1653: a name HTML does not know gives `normal`.
  - docs/parity/ferrum-view/design.md §5.4: `div`, `section`, `article`, `aside`, `header`, `footer`, `nav`, `main` have `display: block` alone, so `unicode-bidi` is initial, `normal`; only an element with `dir` has `isolate`.
- **Open because.** `design.md` §5.4 takes the look from HTML's rendering section and leaves this declaration of it out without saying so. No row of raw/behaviors.jsonl before this run, no decision in force and no question of docs/parity/ferrum-view/questions.md was found that names this case (a grep of questions.md, docs/decisions/ferrum-view.md, raw/decisions.jsonl and raw/improvements.jsonl).
- **Bears on it.**
  - For a piece drawn as a block the value changes no order (deduction from CSS Writing Modes: a block is a paragraph of its own). For a `div` mark a theme draws `inline` it changes the order displayed around it, and cm6's own order knows of it only through `bidiIsolatedRanges` (mirrors/cm6/view/src/editorview.ts:1125-1132).
  - `article`, `aside`, `header`, `footer`, `nav` and `main` were not read for this property.
- **Blocks.** The tests of the resolver that read F1651 to F1653 (view.EditorView.mountStyles.B35), and the resolver's module.
- **Raised by.** spec-auditor (ferrum-view S5, theme resolution), 2026-12-31 (chunk question render-q38, item view.cm6.052).
