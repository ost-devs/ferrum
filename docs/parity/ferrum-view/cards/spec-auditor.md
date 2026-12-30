# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: *Input lengths*, ordered by S5 calls 8, 12 and 14, *Theme resolution*, by calls 9 and 10, or *Beside the fixtures*, by call 14 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
and the section "Rows" hold what you write. Everything you need is here; `docs/workflow/specification.md` §5, §6 and §8
is the method behind it, for when this card is not enough.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for top-level
`await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"` (`rng`, `capture`,
`encode`, `fixtureWriter`: `tools/cm6/oracle-lib.ts`), the language as `"@harness/program"`, the browser runner as
`"@harness/browser"` (`tools/cm6/browser.ts`, its header) and the page's ops as `"@harness/page"` (`tools/cm6/page.ts`).
A probe that needs a document runs in the page with `npx tsx --tsconfig .harness/view/tsconfig.json
tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header says what a page probe is); write no runner of your own.
Your working files go in the directory the session names to you at your start (`.scratch/spec-auditor/<your id>/`).
Every probe behind a value you record is committed under `docs/parity/ferrum-view/oracle/cm6/<chunk>/`, never only in
that directory. No commit: the orchestrator merges.

## Rows: the forms every run writes

**Another chunk's row.** You write only your section's chunks' files. Where a run of cm6 shows a row of another chunk wrong, write nothing about it in any row, yours included (a hazard restating it goes stale when that row is corrected): settle your own work with your fixture and name in your report the row, the fixture or probe case, and what it shows; the orchestrator gives the correction to a run of its own (`docs/workflow/specification.md` §8 item 2).

**Decisions in force**: `.claude/rules/decisions.md` (D1 positions in UTF-8 bytes, D2 the line tree, D6 immutable
`Send + Sync` values, D11 cm6 as the floor, D12 input excluded by type, D13 errors as panics, D14 Rust forms of
JavaScript shapes, D15 `@internal` members, D16 improvements, D17 the integer domain, D7 style, D8 input: confirmed by
the maintainer, what they release in `docs/decisions/ferrum-view.md` "S1 dispositions (5)");
`.claude/rules/rust-naming-decisions.md` for names; `docs/parity/ferrum-state/design.md` for the values the view passes
to the state. D4 (how the core asks a surface for geometry, where bidi order is computed) is
`docs/parity/ferrum-view/design.md` §3; D8's form is its §4.

**Schemas.** The chunk files are joined: every chunk's rows are in one file under `docs/parity/ferrum-view/raw/`, each
with its `chunk`, and every run of this card edits these files in place, its own chunks' rows only (one run at a time).
One JSON object per line; ids stable once written; a row keeps its place in its file.
- `raw/behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[],
  golden_note, chunk` (no `cm6_tests`: the test rows hold the relation). `id` `view.<item>.B<n>` (the inventory `item`,
  `n` after the item's last), and `view.<item>.<c>.B<n>` for an item whose inventory `chunk` is not `<c>` (a unit of
  your scope that another chunk's item reaches; the check fails an id without it, Q34); `item_id` the inventory id;
  `cm6` `mirrors/cm6/view/src/<file>:<line>[-<line>] (<symbol>)`, several separated by `; `, the line or narrow range
  the join reads; `fixtures` and `golden_note`, one of them filled. A behavior missing here is missing from Ferrum; a
  `cm6` citing too wide a range fails the join. A row whose `text` a run shows wrong or narrower than its input class
  gets that field corrected and `corrected: [{"was": <the old text>, "fixtures": [<ids that show it>], "why": <one
  line>}]` appended to (a row that has one keeps its entries). A text that states, as if it happened, the effect of a
  branch its `golden_note` says no input reaches is corrected to the code's condition, with `fixtures: []` and a `why`
  that names the note's site (Q181).
- `raw/tests.jsonl`: `id, file, line, describe, name, generated, scenario, expected, behaviors[], class, class_reason,
  port_notes, chunk`.
- `raw/throws.jsonl`: `cm6, kind, error, condition, protects, checkable, public_entry, behaviors[], fixtures[],
  tests[], positions, chunk`; a corrected `error` or `condition` takes `corrected` as a behavior does, `was` an object
  of each field changed with its old value.
- `raw/contracts.jsonl`: `item_id` (an inventory id, or null when no single row owns the question), `units`
  (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them, for example
  `mirrors/cm6/view/src/dropcursor.ts:42 drawDropCursor.readPos`), `question`, `logic`, `fake`, `chunk`, and on some
  rows `via` (each unit the row's reach passes through in code Ferrum does not port, `<file>:<line> <symbol>`), `kept`
  and `corrected` (as a throws row's). A row's key `contracts:<chunk>:<n>` is its place among its chunk's rows in this
  file, and S4 item 3's outcome rows name rows by it: never add, remove or move a row.
- `raw/positions.jsonl`: `chunk, op, where, field, text, source, evidence, note` (the "Fixtures" section).
- `raw/inventory.jsonl`, your chunks' rows: only `does`, `platform`, `used_by` (S1's additions to the checker's list
  `raw/used_by.jsonl`, each `"<package>: <file>:<line> (<enclosing item>), <how found>"`) and `used_by_note`; never
  `disposition` or `reason`, the consultant's.
- `raw/units.jsonl`: `logic` only, of the units your section names.

**Questions**: each question cm6's code does not settle goes in `raw/<c>-questions.jsonl`, a new file of your chunk,
in the shape of `CLAUDE.md` "Raising a question": `{id, item_id, problem, found[], open_because, bears_on[], blocks,
raised_by}`, `id` `<c>-q<n>` after the chunk's last id (your section gives it); no options, no recommendation. The
crate's open questions are in `docs/parity/ferrum-view/questions.md`: add new facts to one only as a new question citing
it. A disposition or a reason you doubt is a question, not a reading of your own.

## Fixtures: what every fixture and positions row follows

**Read first**, in this order: the headers of `tools/cm6/program.ts` (the one language: steps, expressions, `out`,
the language's ops, kinds, ops between steps), `tools/cm6/page.ts` (the browser ops your `interp.ts` registers with
`browserOps(lang)` and names in its header: `clock.advance`, `input.*`) and `tools/cm6/browser.ts` (the page, the clock,
platforms). A chunk of
ferrum-state written the same way, for the shape of an `interp.ts` and a generator: `docs/parity/ferrum-state/oracle/cm6/text/`.

**The runner.** Your chunk runs in the page (`order.json` `engines`): a generator opens
`const b = await openBrowser({crate: "ferrum-view", chunk: "<c>"})`, puts `engine: await b.stamp(<platform>)` in
each input, writes `fixtureWriter(...)(item_id, behaviors, input, b.run(input))` without `await`, so that its programs
run on several pages at once (the writer keeps the order), and ends with `await b.close()`, which waits for them. A
program that may not end runs as `b.run(input, ms)` and records `{"timeout": ms}` when the page stops it (property 10).
Every program runs in a fresh document and JavaScript realm (property 9): module state (the bidi arrays, plugins
and facets defined at module level) starts as a page load leaves it, so an output depends on its own program
alone; a state that needs several steps is built by the steps of one program. `spec_check` also imports your `interp.ts` in Node, outside any page (`tools/cm6/replay.ts`): a browser global such as `KeyboardEvent` or `document` is read inside an op when it runs, never at module level. Time moves only by `clock.advance`;
input only by the `input.*` ops; the platform by the input's top-level `platform` (`linux` when absent). Geometry is a
function of the text: `tools/cm6/browser/ferrum-test.ttf` gives advances 0, 8 or 16 px by code point
(`tools/cm6/browser/font-classes.json`), and `docs/parity/ferrum-view/oracle/cm6/metrics.json` the line height and
character width the page measures.

**For every behavior** you add or whose fixtures you add, as `docs/workflow/specification.md` §5 item 3 says:
fixtures that a generator writes by running the program through your `interp.ts`, never by hand; an op per cm6
entry point with its kinds (`api`, `internal`, `identity`, `callbacks`, `harness`) and its arguments as data; every
number that is a position, offset or length passing between the program and cm6, results and callback arguments
included, marked in the op's header line and given its row of `raw/positions.jsonl` (`chunk, op, where, field,
text, source, evidence, note`: the schema of `docs/workflow/specification.md` §4) when you write the op. A number cm6
passes to a function your op makes (or that the function reads from what cm6 passes it) is `where` "callback", with
that op as `op`; the function records it through `p.passed(op, value)` (`tools/cm6/program.ts`), as
`log?.push(["lineMarker", ...p.passed("fn.lineMarker", [line.from, line.to]), line.top])`, so that the text classes
check sees it (M114). A position reaches the output as a number, never inside a string you build from it. The text
classes of `docs/workflow/specification.md` §5 item 3 for each behavior whose result is measured on text (a behavior
whose every position is 0, as in an empty document, gets an `astral_note` on its row saying why, never a fixture shaped to
carry an astral character; `spec_check` accepts the note only where every position its fixtures return is 0); the dimensions this package turns on (left
to right, right to left and mixed lines; wrapping on and off; replaced ranges, inline and block widgets; tabs; the
viewport's edges in a document taller than the editor; the platform where a branch reads it) where the behavior's
result turns on them; the consumer values the behavior lists. A behavior no program can reach in the page gets
`golden_note` with the reason, and stays without fixtures; one whose fixtures reach some of its branches keeps them, and its
`golden_note` names each branch they leave unreached as `` `<file>:<line>` `` and why no run reaches it. A platform or
a page state cm6 reads is set by the runner, not a reason (`docs/workflow/specification.md` §5 item 3). Each throw of your chunk in `raw/throws.jsonl` gets the fixtures
that reach it. Generators draw from `rng` of `"@harness/lib"` (reseeded by `ORACLE_SEED_SALT`) and state in their
header the seed, the count and the checklist of `docs/workflow/specification.md` §5 item 5.


## input lengths: input, tooltip, view

**Redoes:** none

Your chunks: `input`, then `tooltip` (item 6 alone), then `view` (item 10 alone). Write every item of `input` before you read for the other two. In items 1 to 5
cm6 counts an amount in UTF-16 units, or places a second cursor by an offset: Ferrum counts bytes for positions and UTF-16 units for amounts (D1), so an
implementation that mixes the two passes every fixture written so far. Each item is a fixture that such an implementation fails. Choose
the input yourself, and show the property by the output: a program whose output is the same with the amount counted in bytes
shows nothing. The behavior's text is corrected, with its `corrected` entry, where it does not say what the fixture shows.

1. **`view.applyDefaultInsert.B10`**: outside the copy conditions, with a second cursor after the change, (a) a replacement that changes
   the text's length; (b) one that keeps its UTF-16 length and changes its UTF-8 length; (c) one that shortens the document so that
   the second cursor's old offset lies past its end, which throws. `docs/parity/ferrum-view/oracle/cm6/input/probe-call8.ts`,
   cases `multi`, shows the three on cm6. The throw is a row of `raw/throws.jsonl` if none covers it (the rows of
   `checkSelection` there have other conditions).
2. **`view.applyDefaultInsert.B1`**: the atomic branch taken with a second cursor, which the transaction drops (the same probe, "atomic
   with a second cursor").
3. **`view.applyDefaultInsert.B5`**: a composition change whose end lies at most 10 UTF-16 units and more than 10 UTF-8 bytes
   before the main selection's end, with a second cursor that receives the copy.
4. **`view.rectangleFor.B1`**: a rectangle with an end at most 2000 UTF-16 units and more than 2000 UTF-8 bytes into its line, which
   stays in column mode.
5. **`view.absoluteColumn.B1`**: a rectangle that starts and ends at the ends of wrapped lines (the same probe, `rect`).
6. **`view.HoverPlugin.activateHover.B2`** (`tooltip`) says that a rejected request stays pending, so that the next update asks the
   source again 20 ms later (`view.HoverPlugin.update.B1`), with a fixture that shows it:
   `docs/parity/ferrum-view/oracle/cm6/tooltip/probe-call12.mts`, case "rejected", is the program.
7. and 8. **`view.handlers.mousedown.B8`** says what `docs/parity/ferrum-view/design.md` §4.5 says, its table included; read that
   section first: it is decided and binds, and the text written before the table is wrong where they differ. A fixture of each of these, every
   press trusted (`input.mouse`):
   - on a selection the platform shows, a press and a release in place of the middle button, of the secondary button, and of the
     primary button with Shift (`docs/parity/ferrum-view/oracle/cm6/input/probe-press-shown.mts` and `probe-press-rest.mts` beside it);
   - within 2000 ms of a touch: a press and a release in place on a shown selection; a double and a triple click; and a move
     before the release (`probe-press-rest.mts`, its cases "after a touch");
   - a press during which `clickAddsSelectionRange` throws, released in place.

   The behavior names the fixtures with the table's case each records; read each output against the table before you name it.
   A result the table does not give is a question of yours, with the table's result and the output side by side; never a
   change of the table. `probe-press-rest.mts` copies this chunk's directory under `.scratch/` when it runs; no item needs its addition to the interpreter.
9. **References to that behavior**, text only. The sentences of `view.MouseSelection.constructor.B1` and
   `view.MouseSelection.select.B1` on what the browser does after a trusted press that was not prevented become a reference
   to `view.handlers.mousedown.B8`. `view.eventBelongsToEditor.B4` says that such a press in a widget changes no selection in Ferrum
   (`design.md` §4.5), and that F0371's transaction is Chrome's hit test on the widget's text. Each with its `corrected` entry.
10. **`view.EditorView.update.B13`** (`view`) says what happens when one transaction shortens the document and scrolls to a position
    past its new end and at most at its old one: the target is kept there; every frame and every geometry query fails with
    `No tile at position <pos>`; the next transaction that changes the document fails while the target is mapped, and the
    document stays as it was. `docs/parity/ferrum-view/oracle/cm6/view/probe-editorview-shrink.ts`, cases pastNewEnd, atOldEnd and
    pastOldEnd, shows it. A fixture shows each of these, with the `corrected` entry. In `raw/throws.jsonl`, the row of chunk `view` whose `error` is
    `No tile at position ${pos}` names this condition beside the negative position, and a row on `ChangeDesc.mapPos`'s error names this
    way to it, if none does.

New fixtures of `input` go in one new generator, `gen-fix-4.ts` beside the others in `docs/parity/ferrum-view/oracle/cm6/input/`,
named last in `input`'s list of `docs/parity/ferrum-view/oracle/cm6/order.json`, ids from F1659. That of `tooltip` goes in
`gen-fix-3.ts` in `docs/parity/ferrum-view/oracle/cm6/tooltip/`, named the same way, ids from F0727.

Those of `view` go in `gen-fix-2.ts` in `docs/parity/ferrum-view/oracle/cm6/view/`, named the same way, ids from F0614.

Shape: `gen-fix-3.ts` of `input`, `gen-fix-2.ts` of `tooltip` and `gen-fix-s2.ts` of `view`, the last ones written. Every fixture already recorded regenerates identical.

**Before you report**, `python3 tools/spec_check.py ferrum-view --chunk input`, the same with `tooltip` and the same with `view`
pass (give the last ten lines of each), and `python3 tools/spec_mutants.py ferrum-view input --check`, the same with `tooltip`
and the same with `view` list nothing unsettled. The three whole checks take several minutes each: run each once, when its chunk's rows are final,
and `--no-run` while you work.
**Final report:** per item, the ids written or corrected and the property its output shows; the fixtures of items 7 and 8 with the
table's case each records; the questions raised; then the two lines `CLAUDE.md` "Reporting from a card" asks for.

Question ids: from `input-q38`, from `tooltip-q15` and from `view-q12`.

## theme resolution: render, layer

**Redoes:** none

Your chunks: `render`, then `layer` (items 6 and 7, text only). Read first `docs/parity/ferrum-view/design.md` §5.1 to §5.6:
the typed style, its selectors, which rule wins, the `style` attribute's reader. They are decided and bind. What they lack is a
reference: Ferrum's resolver will be compared with the fixtures you write, so what matters in each program is that a resolver wrong
in the one property named gives another output. A result `design.md` §5 does not give is a question of yours, with the output and what `design.md` §5
gives side by side; never a change of either.

**The op.** `view.computed` of `docs/parity/ferrum-view/oracle/cm6/render/interp.ts` (its line in the header, and `:764`) takes two
optional keys: the pseudo-element (`"::before"`, `"::after"`, `"::selection"`) and the index among the elements that match the
selector (the first when absent). Every fixture already in `docs/parity/ferrum-view/fixtures/render.jsonl` regenerates identical.

**The programs.** One new generator, `gen-fix-3.ts` beside the others in `docs/parity/ferrum-view/oracle/cm6/render/`, named
last in `render`'s list of `docs/parity/ferrum-view/oracle/cm6/order.json`, ids from F1270; its shape is `gen-fix-s2.ts`'s of the
same directory, but its inputs are drawn from `rng`. Themes come from `ext.theme`, `ext.baseTheme` and `ext.prec`, pieces from
`deco.mark`, `deco.line`, `deco.widget`, `wrapper.create` and the attribute facets through `ext.facet`. Focus is given by
`view.focus`, hover and active by a trusted pointer (`input.mouse`, header of `tools/cm6/page.ts`). Record beside the computed values what Ferrum's resolver is asked with, the tile tree (`view.tiles`) and the
attributes of the editor and the content (`view.attrs`), so that a difference can be placed. Draw only what `design.md` §5.2 and §5.3 hold: a program with a
property or a selector outside them shows nothing about Ferrum, unless the item asks for one.

Facts read in the page on 2026-12-30, so that you need not probe them: `getComputedStyle` with `"::selection"`,
`"::before"` and `"::after"` gives those pseudo-elements' own values; `content` is `none` for a pseudo-element no rule gives
content. For the size and place properties of a drawn element it gives the value layout used, not the cascade's: `top` of a positioned mark no
applying rule places reads `0px`, where the cascade gives `auto`. `design.md` §5.4 leaves `auto` and percentages to the
surface's layout, so a behavior states no such reading as the resolver's result. A shorthand can be read too, but `design.md` §5.2 resolves
longhands: read those.

The behaviors go to inventory item `view.cm6.052`, ids after `view.EditorView.mountStyles.B6`. Each cites the line whose rules it
resolves, in `mirrors/cm6/view/src/theme.ts`, `mirrors/cm6/view/src/editorview.ts` or
`mirrors/marijn/style-mod/src/style-mod.js`, and says that the browser computes the value. One behavior per item 1 to 5, or more where one text would hold
two rules a test must tell apart. A behavior whose fixtures hold document positions needs one with an astral character before
them, or an `astral_note`.

1. **The winner.** Several themes and base themes at several precedences, whose rules set one property of the same piece. Among the
   programs, some where importance decides; where the more specific selector decides against the order, a nested `&` rule against
   its parent's among them; where a list, `:is()` or `:not()` gives the specificity; where only the order decides. Pseudo-elements
   included. The generator prints, and its header states, how many programs each of these decides, counted from the rules drawn and the output: a kind
   with none is a kind not shown.
2. **Computed values.** `em` and percentages of nested font sizes; a line-height factor inherited by a piece of another font size;
   `bolder` nested; `currentColor`; `inherit` and `initial`; a border width under style `none`; a number a property does not
   allow after one it does (`design.md` §5.1 names which); the `inline` margins and insets in both directions beside their physical sides.
3. **`style` attributes** of a mark, a line, the content and the editor against rules, important and not: shorthands, each color
   notation of `design.md` §5.5, repeated properties, and declarations a browser rejects.
4. **Elements.** Each `tagName` of `design.md` §5.4's default look: plain, nested in itself, and under a theme's class; and the attribute
   `dir` with each value, and in capitals. `docs/parity/ferrum-view/oracle/d7/runs.txt` holds the browser's looks `design.md` §5.4 was written from.
5. **At-rules and lists.** Rules under `@media` `print`, `screen` and `all`; an `&` directly under one (cm6 gives declarations
   the browser drops: `design.md` §5.1); and a comma list one of whose selectors uses `:has()`, which is outside `design.md` §5.3 and which a browser that knows it applies:
   the behavior says which part of the output is Ferrum's.
6. **`view.LayerView.update.B1`** (`layer`). Its last sentence, which leaves the container to Q63, says what is decided: a client reads and writes
   the container's classes, attributes and inline style except `z-index`, and reaches no children (`design.md` §6.4;
   `docs/parity/ferrum-view/raw/decisions.jsonl` `view.cm6.196.d1`, `view.cm6.311.d1`).
7. **`view.LayerView.draw.B2`**, **`view.LayerMarker.update.B1`** and **`view.RectangleMarker.update.B1`** (`layer`) say which
   part of their text is cm6's alone: in Ferrum a marker's `update` receives only a marker of its own type
   (`view.cm6.200.d1`, `view.imp.012`), and the outputs that differ are those of
   `docs/parity/ferrum-view/oracle/marker-kind/fixtures.jsonl`.

Items 6 and 7 change text only, each with its `corrected` entry, and no fixture.

**Before you report**, `python3 tools/spec_check.py ferrum-view --chunk render` and `python3 tools/spec_check.py ferrum-view --chunk
layer` pass (give the last ten lines of each). Each regenerates its whole chunk and takes many minutes: run each once, when its
rows are final, and `--no-run` while you work.
**Final report:** per item, the ids written or corrected; the counts of item 1; the questions raised; then the two
lines `CLAUDE.md` "Reporting from a card" asks for.

Question ids: from `render-q31` and from `layer-q8`.

## beside the fixtures: the page's answers, re-entry

<!-- refs:planned docs/parity/ferrum-view/oracle/surface docs/parity/ferrum-view/oracle/reentry -->

**Redoes:** none

You write two directories alone, `docs/parity/ferrum-view/oracle/surface/` and `docs/parity/ferrum-view/oracle/reentry/`: no row under `raw/`, no
fixture, no question file, no line of a chunk's `interp.ts`, of `tools/` or of `order.json`. Of the sections above, only the header and what "Fixtures" says of the runner
hold for you. Read first `docs/parity/ferrum-view/design.md` §11.1, §11.2 (its first two rows), §3.1, §9.3, §9.4 and §10.1.

**What they are for.** Ferrum's tests lay text out with a fake surface in place of a browser. File 1 is what the fake is compared with, apart from the
core; file 2 is what cm6 does when an application's function calls back into the view, which the fixtures show for few pairs. A Rust
test reads both, so each value is data with its unit and its element, never a sentence.

**The runner.** `openBrowser({crate, chunk})` of `tools/cm6/browser.ts` bundles `docs/parity/ferrum-view/oracle/cm6/<chunk>/interp.ts`, or the
one in the directory `REPLAY_ORACLE` names. A program that needs an op its chunk lacks runs on a copy of the chunk's directory under `.scratch/`, made by the generator when it
runs, with the op added: `docs/parity/ferrum-view/oracle/cm6/input/probe-press-rest.mts` does it (its first lines), and fails when the text it
adds to has changed. A new program of your own may instead be a page probe (`tools/cm6/page_probe.ts`, header).

1. **The page's answers**: `docs/parity/ferrum-view/oracle/surface/gen.ts` writes `answers.jsonl` beside it. Programs of the committed fixtures of every chunk that mounts a view (all
   but `heights`), run through their interpreters, and after the last step the page's own answers for what is drawn: the rectangle of
   each drawn line, wrapper, gap and block widget; the rectangles of each cluster of each drawn text; each line's paddings; the content's box and
   paddings; the scroller's metrics. A row names its fixture (chunk and id), and each answer names what it is of by its place in the document, so that a reader finds
   the same piece in Ferrum's drawn tree. They come from the browser (`getBoundingClientRect`, `getClientRects`, `getComputedStyle`), never from cm6's own
   measures. The last step may leave a measure pending: say in the header what state is read, and keep it the same for all.
   Choose the programs so that each row of the first table of `design.md` §11.1 but the platform's has at least 30, and so that lines that wrap,
   that hold right-to-left text, wide characters, combining characters, tabs, another font size, block wrappers and a set width are each among them. The generator prints,
   and the header states, the count of each. The file stays under 5 MB. Run twice, it gives the same bytes.
2. **Re-entry**: `docs/parity/ferrum-view/oracle/reentry/gen.ts` writes `matrix.jsonl` beside it.
   - *Part one*: one row for each pair of a kind of function an application gives and a public method or getter of `EditorView` in scope. The kinds are those of `design.md` §9.3 and §9.4,
     listed in the file's header with cm6's name. The members are the rows of `raw/inventory.jsonl` whose `item` begins `EditorView.` and whose `disposition` is
     not `DROP`. The arguments are valid at rest. The row says what the call gives inside the function (its value, or its error with class and message), and what the view
     gives after a frame: the document, the selection, the drawn text. A call that is made again by its own effect (a `dispatch` from an update listener) is made once.
   - *Part two*: one row for each kind: the function throws once. The row says who received the error (the caller, the exception sink, the console, the page), and what a
     change, a frame and a read of the drawn text give after.
   - A kind whose function a program cannot reach is a question of your report, with what you tried.
   The header says what a row holds, and the generator prints the number of kinds and members and of the pairs with no row, which is 0. Run twice, it gives the same bytes.

**Before you report**: both generators run twice with the same bytes (give the `sha256sum` of each file, both times), and `git status --short` shows
nothing outside the two directories.
**Final report:** the counts of item 1; the kinds and members of item 2; every pair whose call gives an error, by message; the questions; then the two lines
`CLAUDE.md` "Reporting from a card" asks for.
