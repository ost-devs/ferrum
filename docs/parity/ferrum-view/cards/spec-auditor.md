# spec-auditor card: ferrum-view, S4 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: a coverage run or a contracts via run of a chunk or a group of chunks.
Everything you need is here; `docs/workflow/specification.md` §5, §6 and §8 is the method behind it and
`docs/parity/ferrum-view/plan.md` "S4: what changes for this crate" the procedure, for when this card is not enough.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for top-level
`await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"` (`rng`, `capture`,
`encode`, `fixtureWriter`: `tools/cm6/oracle-lib.ts`), the language as `"@harness/program"`, the browser runner as
`"@harness/browser"` (`tools/cm6/browser.ts`, its header) and the page's ops as `"@harness/page"` (`tools/cm6/page.ts`).
A probe that needs a document runs in the page with `npx tsx --tsconfig .harness/view/tsconfig.json
tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header says what a page probe is); write no runner of your own.
Consumer packages to grep for values: every `mirrors/cm6/*/src/` that uses the item (`language`, `commands`, `search`,
`autocomplete`, `lint`, `merge` first).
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
to the state. Open: D4 (how the core asks a surface for geometry, where bidi order is computed): write facts it rests on,
never a design.

**Schemas** (one JSON object per line; ids stable once written):
- `raw/<c>-behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[],
  golden_note` (no `cm6_tests`: the test rows hold the relation). `id` `view.<item>.B<n>` (the inventory `item`), and `view.<item>.<c>.B<n>` for an item whose
  inventory `chunk` is not `<c>` (a unit of your scope that another chunk's item reaches: ids are one space across the
  crate, and the other chunk's run cannot see yours; the check fails an id without it, Q34); `item_id` the inventory id; `cm6`
  `mirrors/cm6/view/src/<file>:<line>[-<line>] (<symbol>)`, several separated by `; `, the line or narrow range the
  join reads; `fixtures` and `golden_note`, one of them filled. A behavior missing here is
  missing from Ferrum; a `cm6` citing too wide a range fails the join.
- `raw/<c>-skeleton.jsonl`: `file, line, kind, note`, `kind` as the printer gives it.
- `raw/<c>-tests.jsonl`: the rows of `docs/parity/ferrum-view/raw/tests.jsonl` for the test files, same `id, file, line, describe, name,
  generated`, with `scenario, expected, behaviors[], class, class_reason, port_notes` filled.
- `raw/<c>-throws.jsonl`: `cm6, kind, error, condition, protects, checkable, public_entry, behaviors[], fixtures[],
  tests[], positions`.
- `raw/<c>-contracts.jsonl`: `item_id` (an inventory id, or null when no single row owns the question), `units`
  (`<file>:<line> <symbol>` as `tools/cm6/unit_facts.py` prints them, for example
  `mirrors/cm6/view/src/dropcursor.ts:42 drawDropCursor.readPos`), `question`, `logic`, `fake`.

**Questions**: each question cm6's code does not settle goes in `raw/<c>-questions.jsonl` in the shape of `CLAUDE.md`
"Raising a question": `{id, item_id, problem, found[], open_because, bears_on[], blocks, raised_by}`, `id`
`<c>-q<n>`; no options, no recommendation. The crate's open questions are in `docs/parity/ferrum-view/questions.md`:
add new facts to one only as a new question citing it. A disposition you doubt is a question, not a reading of your own.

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

**For every behavior** of your chunk (and your part's files), as `docs/workflow/specification.md` §5 item 3 says:
fixtures that a generator writes by running the program through your `interp.ts`, never by hand; an op per cm6
entry point with its kinds (`api`, `internal`, `identity`, `callbacks`, `harness`) and its arguments as data; every
number that is a position, offset or length passing between the program and cm6, results and callback arguments
included, marked in the op's header line and given its row of `raw/<c>-positions.jsonl` (`chunk, op, where, field,
text, source, evidence, note`: the schema of `docs/workflow/specification.md` §4) when you write the op. A number cm6
passes to a function your op makes (or that the function reads from what cm6 passes it) is `where` "callback", with
that op as `op`; the function records it through `p.passed(op, value)` (`tools/cm6/program.ts`), as
`log?.push(["lineMarker", ...p.passed("fn.lineMarker", [line.from, line.to]), line.top])`, so that the text classes
check sees it (M114). A position reaches the output as a number, never inside a string you build from it. The text
classes of `docs/workflow/specification.md` §5 item 3 for each behavior whose result is measured on text; the dimensions this package turns on (left
to right, right to left and mixed lines; wrapping on and off; replaced ranges, inline and block widgets; tabs; the
viewport's edges in a document taller than the editor; the platform where a branch reads it) where the behavior's
result turns on them; the consumer values the behavior lists. A behavior no program can reach in the page gets
`golden_note` with the reason, and stays without fixtures; one whose fixtures reach some of its branches keeps them, and its
`golden_note` names each branch they leave unreached as `` `<file>:<line>` `` and why no run reaches it. A platform or
a page state cm6 reads is set by the runner, not a reason (`docs/workflow/specification.md` §5 item 3). Each throw of `raw/<c>-throws.jsonl` gets the fixtures
that reach it. Generators draw from `rng` of `"@harness/lib"` (reseeded by `ORACLE_SEED_SALT`) and state in their
header the seed, the count and the checklist of `docs/workflow/specification.md` §5 item 5.

## S4 matcher, every matcher run

You are S4 item 2's matcher (`docs/workflow/specification.md` §8 item 2, `docs/parity/ferrum-view/plan.md` "S4: what
changes for this crate"): you settle by running cm6 what your chunk's blind list shows that its rows may lack, and
write what is missing. The sections "Rows" and "Fixtures" hold the forms of what you write.

**Write only**, for your chunk `<c>`, under `docs/parity/ferrum-view/`: `oracle/cm6/<c>/` (your `interp.ts`, your
generator, probes), `fixtures/<c>.jsonl`, `raw/<c>-positions.jsonl`, rows appended to `raw/<c>-questions.jsonl`. In
`raw/<c>-behaviors.jsonl` and `raw/<c>-throws.jsonl`: new rows (ids after the item's last), `fixtures`,
`golden_note`, a `hazards` entry as the list below says, and in a row whose `text` (of a throws row: `error`, `condition`) a run shows wrong or narrower than its
input class, that field corrected with `corrected: [{"was": <the old text; for a throws row, an object of each field
changed with its old value>, "fixtures": [<ids that show it>], "why": <one line>}]` added. In `raw/<c>-tests.jsonl`
and `raw/<c>-contracts.jsonl`, what your run section names. In `raw/<c>-blind.jsonl`, only a `settled` field on the
entries the pairing prints. New fixtures go in a new generator `oracle/cm6/<c>/gen-s4.ts`, which `order.json` already
runs last for your chunk: `fixtureWriter(path, false)`, ids from the one after the file's last, as
`docs/parity/ferrum-view/oracle/cm6/render/gen-4.ts` does. A change to an earlier generator (a fixture removed, an
output reshaped) keeps every other fixture's id. Never `raw/<c>-skeleton.jsonl`, the inventory, `order.json` or
another chunk's files.

**Start** with `python3 tools/blind_pair.py ferrum-view <c>`: (i) results and (iii) calls no behavior cites, and (ii)
each dimension with, first, the behaviors of any item citing the unit where it turns, then its item's other behaviors,
and their fixtures' text classes (the full list in
`.scratch/blind-pair/ferrum-view-<c>.txt`). Then `python3 tools/spec_check.py ferrum-view --chunk <c> --no-run`, whose
coverage line names the sites of your scope with no reason (the list: its sites in `docs/parity/ferrum-view/raw/coverage.jsonl` that fall in
the units `python3 tools/chunk_checks.py ferrum-view <c> --scope` prints). Until your generator exists that check also fails on `order.json` naming it.

**For every entry the pairing prints**, read its `cm6` line and the behaviors of its item, and settle it by a run: a
fixture through your `interp.ts`, or a committed probe case where no op can reach it. A result or call a behavior
already states under other lines: that behavior and the fixture that shows it. One no behavior states: a new behavior
with its fixtures. A dimension the item's fixtures do not cross where the code turns on it: fixtures that cross it,
and where its result differs, the behavior that says so. Record each in the entry as `settled`: `{"how": "<one line>",
"behaviors": [ids], "fixtures": [ids], "probe": "<file> <case>"}` (`how` and one of `fixtures` or `probe`). An entry
you find wrong (no such result, a line that does not turn) is settled the same way, its `how` saying so. A fixture's `behaviors` names only your chunk's behaviors: `spec_check --chunk` fails on a fixture that names a behavior whose row does not list it, and you write no other chunk's rows; another chunk's behavior an entry rests on goes in the entry's `settled.behaviors`. A fixture's `behaviors` is written by your generator: a behavior you add after a run goes into the generator, and the generator runs again from `fixtures/<c>.jsonl` cut back to the line before its first id.

**Also, for every row of your chunk:**
- each behavior or throws row with only a `golden_note`, and each row with a `corrected` field: read its text against
  cm6's code and correct it where it is wrong, as above;
- each `golden_note` that rests on a platform or a page state the runner now sets (`tools/cm6/browser.ts`, its header:
  the platforms `linux`, `mac`, `windows`, `android`, `ios`, `safari`, `gecko`; `tools/cm6/page.ts`: `page.resize`,
  `page.visualViewport`): give the row fixtures; remove a note they make untrue, and narrow one they leave partial to
  the branches still unreached, each as `` `<file>:<line>` `` with why no run reaches it;
- each `hazards` entry that says no fixture or platform reaches a branch your fixtures now reach: remove it, or narrow it
  to what still is not reached;
- each coverage site of your scope: a fixture that reaches it, or that note on the behavior that owns its branch; where
  no behavior owns it, a line in your report (`file:line`, why no input reaches it or why it is out of scope), from
  which the orchestrator writes the `verification.md` `## Coverage` entry. `spec_check --chunk <c>` run without
  `--no-run` takes off its list each site your chunk's fixtures now reach, so the list it prints last is what is left;
- each position cm6 passes to a function an op makes (M114, the "Fixtures" section's "For every behavior"): `where`
  "callback", the number through `p.passed(op, value)`, and an astral fixture for each behavior the text classes then
  flag.

**Questions** you find go in `raw/<c>-questions.jsonl` as the "Rows" section's "Questions" says, ids after the file's
last.

**Before you report**: `python3 tools/spec_check.py ferrum-view --chunk <c>` passes (give its last ten lines), and
`python3 tools/blind_pair.py ferrum-view <c> --settled` passes (give its last line). **Final report**: the entries
printed and how many each way settled (already stated, new behavior, new fixtures, wrong entry), the behaviors and
fixtures you added, the rows you corrected with their ids, the notes you removed or narrowed, the coverage sites left
with neither a fixture nor a note and why, the behaviors flagged by the text classes with their fixtures, your
questions' ids; then the two lines of `CLAUDE.md` "Reporting from a card".

## S4, contracts via, every via run

You write only the `via` field and the `question` of rows of your chunks' `raw/<c>-contracts.jsonl`, and the rows with `kept: false` you add there; no other field, file or row. The list of what you settle is, for each of your chunks, `.scratch/chunk-checks/ferrum-view-<c>-no-via.jsonl` as `python3 tools/chunk_checks.py ferrum-view <c> --no-text` writes it: each line a pair, a unit of your chunk's scope (`unit`) and a unit in no chunk's scope that it calls and that reaches the platform (`via`). For each pair, read the call at the unit and the callee (its facts in `docs/parity/ferrum-view/raw/units.jsonl` or `raw/files.jsonl`, and its code under `mirrors/cm6/view/src/`), then write the callee in the `via` of a row whose `units` names the unit:
- a row that asks: its `question` extended with what the kept code reads of the call's answer or effect, where the question does not say it already (for one: `tooltip.ts:268` `tooltipPlugin.readMeasure` reads `fixedRange`'s left as the origin of the left it writes in fixed mode, `tooltip.ts:298`, `:366`, which the row of `view.cm6.217` does not name);
- or, where only code not ported reads what the call gives, a row with `kept: false` naming the unit, whose `question` says what only that code reads.

A row keyed to another item is never moved, and a row's `item_id`, `units`, `logic` and `fake` stay as they are. The form of `via`: a list of `` `<file>:<line> <symbol>` `` keys exactly as the pair file gives them (the row of `view.cm6.255` in `raw/gutter-contracts.jsonl` holds one). Before you report, run `python3 tools/chunk_checks.py ferrum-view <c> --no-text` for each of your chunks: its `contracts via` line prints 0 in no row's via and 0 via entries that are no such reach, and the check passes. Report per chunk the pairs settled, the rows whose `question` you extended (id and the sentence added), the `kept: false` rows added, and anything a pair showed that no row's question covers and you could not settle.

## contracts via, render

**Redoes:** none

Chunks: `render`; 35 pairs in all at 2026-12-25. Do the common section "S4, contracts via, every via run" for them.

## contracts via, input

**Redoes:** none

Chunks: `input`; 33 pairs in all at 2026-12-25. Do the common section "S4, contracts via, every via run" for them.

## contracts via, view, heights, decoration, extension

**Redoes:** none

Chunks: `view` (24 pairs), `heights` (6), `decoration` (2) and `extension` (1); 33 pairs in all at 2026-12-25. Do the common section "S4, contracts via, every via run" for them.

## contracts via, layer, tooltip, gutter, motion

**Redoes:** none

Chunks: `layer` (2 pairs), `tooltip` (11), `gutter` (0: its one pair is in a row's via already) and `motion` (3); 16 pairs in all at 2026-12-25. Do the common section "S4, contracts via, every via run" for them.

## coverage, extension

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/extension/gen-s4-3.ts -->

Chunk `extension`, its coverage sites with no reason after the last matcher, as the whole `python3 tools/spec_check.py ferrum-view` listed them: `mirrors/cm6/view/src/browser.ts:19`, `:21`, `:27`, `:29` (the version reads of the module-level `browser` object). Also `mirrors/cm6/view/src/dom.ts:309`, the module-level Safari 26 test of `preventScrollSupported`, which lies in no unit and so in no chunk's scope: it is given to this run because it is the same kind of module-level platform read as `browser.ts`. For each site do the item "each coverage site of your scope" of the section "S4 matcher, every matcher run": a fixture that reaches it (the runner's platforms, `tools/cm6/page.ts`), or a `golden_note` naming it as `` `<file>:<line>` `` on the behavior that owns its branch, or, where no behavior owns it, a line in your report (`file:line`, why no input reaches it or why it is out of scope). New fixtures go in `docs/parity/ferrum-view/oracle/cm6/extension/gen-s4-3.ts`, which `order.json` runs after `gen-s4-2.ts`, ids after the file's last. `python3 tools/spec_check.py ferrum-view --chunk extension` with a run passes before you report.

## coverage, tooltip

**Redoes:** none
<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4-2.ts -->

Chunk `tooltip`, its coverage sites with no reason after the last matcher, as the whole `python3 tools/spec_check.py ferrum-view` listed them: `mirrors/cm6/view/src/tooltip.ts:52` (`if (!tip) continue` in `TooltipViewManager.update`) and `mirrors/cm6/view/src/tooltip.ts:680` (`if (pos == null) return` in the hover check). For each site do the item "each coverage site of your scope" of the section "S4 matcher, every matcher run": a fixture that reaches it, or a `golden_note` naming it as `` `<file>:<line>` `` on the behavior that owns its branch, or, where no behavior owns it, a line in your report (`file:line`, why no input reaches it or why it is out of scope). New fixtures go in `docs/parity/ferrum-view/oracle/cm6/tooltip/gen-s4-2.ts`, which `order.json` runs after `gen-s4.ts`, ids after the file's last. `python3 tools/spec_check.py ferrum-view --chunk tooltip` with a run passes before you report.
