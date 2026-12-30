# spec-auditor card: ferrum-view, S5's runs ordered (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: *Input fix* with *Callback positions*, ordered by S5 calls 7 and 8 and by the
method review before call 8 (`docs/parity/ferrum-view/plan.md`, "S5: the calls", its paragraph "Runs ordered"). The section "Fixtures"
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


## input fix: input, tooltip

**Redoes:** none

Your chunks: `input`, then `tooltip`. Write every item of `input` before you read for `tooltip`. Read first
`docs/parity/ferrum-view/design.md` §4.1, §4.2, §4.4 and §4.5: they are the decisions items 1 to 5 write into the rows,
and they bind. Whoever writes Ferrum's `input` module and its tests reads these rows and never cm6's DOM path, so a row
that still states what the DOM or the browser does reaches Ferrum as behavior.

1. **The composition observers go** (`design.md` §4.1; `raw/decisions.jsonl` `view.cm6.006.d1`). Remove
   `view.observers.compositionstart.B1` to `B4`, `view.compositionEnd.B1` to `B5` and `view.InputState.keydown.B2` from
   `raw/behaviors.jsonl`, and from `fixtures/input.jsonl` the fixtures that name only them; one that also names a kept
   behavior stays without the removed id. A script on the committed files gives 42 such fixtures and none of the second
   kind; derive the list again from the fixtures' `behaviors`. The generators that write them stop writing them and leave their ids unused, so that every
   later fixture keeps its id, as `docs/parity/ferrum-view/oracle/cm6/render/gen-4.ts:464-467` does (`n += 2`), with a
   comment naming the decision. Three kept behaviors of your chunk cite a removed one in their text,
   `view.InputState.B1`, `view.EditorView.editable.B1` and `view.EditContextManager.constructor.B10`, and so does the
   note of `input.ts:934` in `raw/input-skeleton.jsonl`: each gets the fact itself, or the reference to `design.md` §4.1, in
   place of the id.
2. **The test rows** (`design.md` §4.2). `webtest-domchange#24`: its `class_reason` says it is ported at the improvement delta
   with the reference values of `view.imp.053` (`raw/improvements.jsonl`). `webtest-domchange#23`: its `class_reason` says
   it is ported with the cursor at the insertion.
3. **`view.handlers.mousedown.B7`** states the order of `design.md` §4.4, with its `corrected` entry.
4. **What a press cm6 leaves unprevented does** (`design.md` §4.5; `raw/decisions.jsonl` `view.cm6.064.d4`). A new behavior of
   `handlers.mousedown` (`mirrors/cm6/view/src/input.ts:617`), its id the one after the item's last, states what the core does to
   the selection after a press whose default it leaves unprevented. It names the fixtures that record it: read the output
   of each fixture you name against the rule before you name it. The sentences of `view.isInPrimarySelection.B2`,
   `view.handlers.mousedown.B1` and `view.handlers.mousedown.B4` that describe the browser's default become a reference
   to the new behavior, each with its `corrected` entry. A fixture whose output the rule does not give is a question of
   yours, with the rule's result and the output side by side; never a change of the rule.
5. **Extensions hear a composition** (`design.md` §4.1, its item of that name; `raw/decisions.jsonl` `view.cm6.053.d2`). A new
   behavior of `computeHandlers` (`mirrors/cm6/view/src/input.ts:300`, inventory item `view.cm6.053`), its id the one after the
   item's last, states what the decision says, and names a new fixture: on `linux` (no `EditContext`), a trusted composition of
   two updates and its end over a view whose extension gives an observer and a handler for each of the three types, the record
   showing their order against the update listener's. The program of
   `docs/parity/ferrum-view/oracle/cm6/input/probe-composition-handlers.mts` is this case; the ops exist.
6. **The mutant rows that rested on what item 1 removes** (Q201), after items 1 and 5 are written and their fixtures
   regenerated. `python3 tools/spec_mutants.py ferrum-view input --rescope` removes the rows of the two dropped units (32 at
   the card's writing) and renumbers nothing. `--check` then lists the ids whose fixture is gone (18, in `domchange.ts`,
   `editorview.ts` and `input.ts`), and `--ids <those> --cut 30 --min-ms 60000 --write` runs them on every fixture left. A row that comes back
   `killed` is settled. Each that comes back `survived` you settle one of two ways, as `docs/parity/ferrum-view/plan.md`'s row "S4,
   survivors" says in (a) and (b):
   - *a case*: a program whose output differs under the mutant, written as a fixture and shown `killed` by the same command;
     the behavior that names the entry names the fixture, with its `corrected` entry where its text changes;
   - *an `equivalent`* on the row: why no input Ferrum's types can express gives another result Ferrum reproduces. Both
     sides give one result (name the lines where they meet), or the difference stays in code not ported (name the
     disposition: `input.ts:149` is such code, `design.md` §4.1). A step your lines do not show by themselves is run before the
     row is written, and the `equivalent` cites the case. A composition the protocol can deliver (a start, updates with any
     text and selection, an end) is an input of Ferrum: a row whose defect changes one takes a case.
   An outcome is written only through the tool's `--write`; by hand you write only `equivalent`.

New fixtures of `input` go in one new generator, `gen-fix-3.ts` beside the others in `docs/parity/ferrum-view/oracle/cm6/input/`,
named last in `input`'s list of `docs/parity/ferrum-view/oracle/cm6/order.json`, ids from F1631; those of `tooltip` in
`gen-fix-2.ts` in its directory, the same way, ids from F0724. Shape: `gen-fix-s2.ts` of the same chunk. A generator that would write no fixture is not
written.

7. **Positions `tooltip`'s functions receive** (the review's point 14, `docs/decisions/method.md` "2026-12-30 · The interval
   review before S5 call 8"). In `docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts`, `fn.coords` records
   `p.passed("fn.coords", pos)` in place of `pos`, and `fn.hideOn` records `p.passed("fn.hideOn", t.pos)` in place of
   `t.pos`; their two rows of `raw/positions.jsonl` whose `field` begins `calls[*]` take `where` `callback`. The text
   classes check then sees these positions, which it never did.
8. to 10. With that, `spec_check` fails on **`view.Tooltip.clip.B1`**, **`view.TooltipView.getCoords.B1`** and
   **`view.Outside.B1`**: each has a fixture with a position and none with an astral input. Each gets a fixture whose
   tooltip stands after an astral character of its line, through the chunk's per-behavior generator, or an `astral_note`
   where its text says nothing a position enters. No recorded output changes.

**Before you report**, `python3 tools/spec_check.py ferrum-view --chunk input` and `python3 tools/spec_check.py
ferrum-view --chunk tooltip` pass (give the last ten lines of each), and `python3 tools/spec_mutants.py ferrum-view input
--check`. The two whole checks take several minutes: run each once at the end of its chunk, and `--no-run` while you
work.
**Final report:** per item, the ids written, removed or corrected; the fixtures of item 4 with the rule's case each
records; the ids of new fixtures; the questions raised; then the two lines `CLAUDE.md` "Reporting from a card" asks for.

Question ids: from `input-q35` and from `tooltip-q15`.
