# spec-auditor card: ferrum-view, S4 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: an S4 item 4 fix run of a chunk, written from S4 item 3's mismatches.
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

**Schemas.** The chunk files are joined: every chunk's rows are in one file under `docs/parity/ferrum-view/raw/`, each
with its `chunk`, and every run of item 4 edits these files in place, its own chunks' rows only (one run at a time).
One JSON object per line; ids stable once written; a row keeps its place in its file.
- `raw/behaviors.jsonl`: `id, item_id, text, cm6, hazards[], stack[], consumer_values[], cost, fixtures[],
  golden_note, chunk` (no `cm6_tests`: the test rows hold the relation). `id` `view.<item>.B<n>` (the inventory `item`,
  `n` after the item's last), and `view.<item>.<c>.B<n>` for an item whose inventory `chunk` is not `<c>` (a unit of
  your scope that another chunk's item reaches; the check fails an id without it, Q34); `item_id` the inventory id;
  `cm6` `mirrors/cm6/view/src/<file>:<line>[-<line>] (<symbol>)`, several separated by `; `, the line or narrow range
  the join reads; `fixtures` and `golden_note`, one of them filled. A behavior missing here is missing from Ferrum; a
  `cm6` citing too wide a range fails the join. A row whose `text` a run shows wrong or narrower than its input class
  gets that field corrected and `corrected: [{"was": <the old text>, "fixtures": [<ids that show it>], "why": <one
  line>}]` appended to (a row that has one keeps its entries).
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

## Item 4: every run

You are an S4 item 4 fixer (`docs/workflow/specification.md` §8 item 4): S4 item 3's verifiers ran a sample of the
crate's rows against cm6, and you fix in its rows each mismatch they recorded for your chunks. The sections "Rows" and
"Fixtures" hold the forms of what you write.

**Start** with `python3 tools/spec_verify.py ferrum-view mismatches` and the options your section gives: your list,
each mismatch under its subject, with its outcome row (`raw/verify-<part>.jsonl:<line>`), its check, its severity,
`uncrossed` where the verifier's case crosses no fixture or probe of the row, and the verifier's whole note: what the
row says, what cm6 does, the run that shows it and the probe it ran. Then `python3 tools/spec_check.py ferrum-view
--chunk <c> --no-run`: before your first edit its one failure is `order.json` naming your generator, until you write it. A probe a note names is in its part's directory under
`.scratch/verifier/`: `drawn-1` `a0727dabc7a6abc3a/`, `drawn-2` `a51a1bd34cf8d6703/`, `drawn-3` `a0d6344763ed0dc78/`,
`drawn-4` `a1d29ca0758459418/`, `drawn-5` `aa8bbfd32efaa4672/`, `contracts-3` `a8ba84776f608a798/`, `contracts-4`
`ae844d9d680dc81a2/`, `contracts-render` `af29563fcf4b78a6e/`, `contracts-input` `af74e018708665cb6/`.

**For every mismatch** of your list, read the note against the row and cm6's code, and run cm6 where the note rests on
a run:
- fix it in the row it names, as the note shows: a behavior's `text` (with its `corrected` entry), `consumer_values`,
  `stack`, `hazards`; a test row; a contract row's `question`, `logic`, `fake`, `via` or `units`; an inventory row's
  `does`, `platform`, `used_by` or `used_by_note`;
- a `claims` mismatch marked `uncrossed`, and any other whose note names a result of a run that no fixture records:
  a fixture of that case, built from the probe case the note names, through your generator, and the behavior's `text`
  states what the fixture shows, the fixture in its `fixtures`;
- a mismatch on a `disposition` or a `reason` (whether the item's disposition holds, what its reason sentence says):
  the consultant's, settled at `docs/decisions/ferrum-view.md` "2026-12-25 · S4 item 3's findings on the consultant's
  fields"; you fix only the other fields its note names;
- a mismatch your run of cm6 shows wrong (cm6 does what the row says): no change, and your report gives the run;
- a fix that falls in another chunk's row: "Another chunk's row" in the section "Rows".

**New fixtures** go in the new generator your section names, which `order.json` already runs last for your chunk:
`fixtureWriter(path, false)`, ids from the one after the file's last, header and checklist as
`docs/parity/ferrum-view/oracle/cm6/decoration/gen-s4.ts` has them. A change to an earlier generator (a fixture's
`behaviors` rewritten) keeps every fixture's id. A fixture's `behaviors` names only your chunk's behaviors and is written
by the generator: a behavior you add after a run goes into the generator, and the generator runs again from
`fixtures/<c>.jsonl` cut back to the line before its first id. Never `order.json`, `raw/<c>-skeleton.jsonl`,
`raw/<c>-blind.jsonl` or another chunk's files.

**Before you report**: `python3 tools/spec_check.py ferrum-view --chunk <c>` passes (give its last ten lines), and
`python3 tools/spec_verify.py ferrum-view check` passes (its first line: the outcome rows still name every subject).
**Final report**: for each mismatch, by its outcome row, what you did (the fields fixed, the fixtures added, or the
run that shows the note wrong); the behaviors and fixtures you added; your questions' ids; then the two lines of
`CLAUDE.md` "Reporting from a card".

## tooltip, item 4

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix.ts docs/parity/ferrum-view/raw/tooltip-questions.jsonl -->

**Redoes:** none

- Chunk `tooltip`: `python3 tools/spec_verify.py ferrum-view mismatches --chunk tooltip` prints 11 mismatches, 1 high
  (`view.tooltipPlugin.createTooltip.B2`), on 8 subjects (`contracts:tooltip:1` to `view.cm6.235`).
- Also, from `docs/parity/ferrum-view/plan.md` row "S4, item 4" (ii) and row "T8a": `mirrors/cm6/lsp-client/src/hover.ts:43`
  (`above: true` in the object a `.then` callback returns as a `Tooltip`) in the consumer values of the behaviors of
  `view.cm6.222`; and the entries T8a added to `docs/parity/ferrum-view/raw/used_by.jsonl`, `mirrors/cm6/lsp-client/src/hover.ts:35`, `:36`, `:37`
  and `:43` in `view.cm6.219` to `view.cm6.222` (`Tooltip.pos`, `end`, `create`, `above`), read into those items'
  behaviors' consumer values as the section "Rows" gives.
- Also, from `render` part 2's item 4 run (`docs/parity/ferrum-view/raw/verify-drawn-4.jsonl:20`, subject `view.cm6.079`), one row of chunk
  `extension`: the test row `webtest-extension#03` of `docs/parity/ferrum-view/raw/tests.jsonl`
  (`mirrors/cm6/view/test/webtest-extension.ts:54-57`, a `contentAttributes` value `{spellcheck: "true"}` replacing the
  base `spellcheck` "false") has empty `behaviors`, and its `class_reason` says the facet waits on D7, which the
  maintainer has confirmed (section "Rows", "Decisions in force"). Name in it the behaviors the test pins (the run read
  them as `view.attrsFromFacet.B1` and `view.EditorView.updateAttrs.B2`; F0053 already records a facet value replacing a
  base one) and bring its `class_reason` to D7 as decided; check both against cm6.
- Generator: `docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix.ts`, ids from F0401 (after `gen-s4-2.ts`'s F0400). If
  no mismatch needs a fixture, write none: `spec_check --chunk tooltip` then fails only on `order.json` naming it; say
  so in your report and leave `order.json` alone.
- Questions: ids from `tooltip-q12`.

**Write:** the test row `webtest-extension#03` above; the rows of chunk `tooltip` in `docs/parity/ferrum-view/raw/behaviors.jsonl`,
`docs/parity/ferrum-view/raw/tests.jsonl`, `docs/parity/ferrum-view/raw/throws.jsonl`,
`docs/parity/ferrum-view/raw/contracts.jsonl`, `docs/parity/ferrum-view/raw/positions.jsonl` and
`docs/parity/ferrum-view/raw/inventory.jsonl` (the fields the section "Rows" gives); `docs/parity/ferrum-view/oracle/cm6/tooltip/`;
`docs/parity/ferrum-view/fixtures/tooltip.jsonl`; `docs/parity/ferrum-view/raw/tooltip-questions.jsonl`.
