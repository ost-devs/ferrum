# spec-auditor card: ferrum-view, S4 (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment names your section: a fix run of the second sample, for one or a few chunks, written from the
mismatches the second sample's verifiers recorded (`docs/parity/ferrum-view/plan.md`, the row "S4, second sample"); its
section "Second sample fixes: every run" and the sections "Rows", "Fixtures" and "Survivors" hold what you write.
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

## Survivors: every run

You settle T8's survivors in your chunks. T8 (`tools/spec_mutants.py`) wrote into cm6's code, at each branch entry of a
unit in the chunk's scope, mutants that force the entry's decision one way, as `tools/cm6/mutate.cjs` defines them in
its header and helpers (`__fmC`, `__fmL`, `__fmN`): `T` true and `F` false, the condition still evaluated; `L` the
left side as the result, the right never evaluated; `R` the right side as the result, after the left is evaluated; `S`
an early return or throw skipped, its expression not evaluated; `Z` a loop statement skipped, a `for`'s initializer included; `N` a `?.` chain
`undefined`, the chain not evaluated. It ran each on the fixtures that reach the entry. Read the helpers before you
judge whether a side effect of a condition, an operand or a chain happens under a mutant. A `survived` row of `raw/<c>-mutants.jsonl` is a forced outcome
that no fixture of the chunk tells apart. Each says either that a case of cm6 is not pinned, or that the decision
makes no difference Ferrum would reproduce.

**Start** with `python3 tools/spec_mutants.py ferrum-view <c> --report`. It lists the survivors by unit (`line kind op`,
and how many fixtures reached the entry: 0 means none did), then, apart, those at an entry `raw/<c>-skeleton.jsonl`
notes. `--check` lists by id the survivors not yet settled. A row is
`{id, file, line, kind, symbol, entry, op, outcome, fixture, reached, ms}`, and `cut`, `min_ms` and `survived_by` where
T8b reran it.

**For every entry** with a `survived` row, take its rows together (one decision's forced outcomes) and settle each row
one of three ways:
- **(a) A case.** Write a program, through your chunk's interpreter, whose output differs under the mutant, as a
  fixture with its positions rows (section "Fixtures") in the new generator your section names. Then show it with
  `python3 tools/spec_mutants.py ferrum-view <c> --ids <id>,… --cut 30 --min-ms 60000 --write`: the row must come
  back `killed` by your fixture. A row that comes back `timeout` or `survived` is not a case shown. The behavior that
  names the entry states the case, with its `corrected` entry when its text changes. If none does, a new behavior
  states it.
  A difference only the browser's report of uncaught errors shows (an exception thrown by an event listener, which
  has no caller to receive it) is a case too: record it through an op of your chunk's interpreter that reads that report
  as `page.errors` does in `docs/parity/ferrum-view/oracle/cm6/tooltip/interp.ts` (its header, "Ops of the S4 survivor
  run, part 3"; kind `harness`), and let the behavior state what escapes, or that nothing does. Under D13 a failure
  that escapes an event's entry point is something Ferrum gives as cm6 does, so it is no `equivalent`; what Ferrum's
  replayer compares for it is Q166's, at S5.
- **(b) Equivalent.** The row's `equivalent` says why no input Ferrum's types can express (D12) gives, with the
  decision forced, another result that Ferrum reproduces. Only these reasons qualify:
  - both sides give one result: name the lines where they meet;
  - the side only does work that no output reads: a cache, or a measure that measures the same;
  - the difference is JavaScript's alone, such as `undefined` where `null`, which no reader tells apart (D11 (c));
  - the difference is only in code disposed `DROP`: name the disposition. This holds whether or not a behavior
    states that code with fixtures (such behaviors exist so that every reached site is named, and the replay design
    decides each op), so a case there is written only when you cannot show that the difference stays inside that
    code. It does not hold where an open question puts that code's disposition in question, since its answer may bring
    the code into Ferrum: search `docs/parity/ferrum-view/questions.md` for the unit's symbol (among them Q87, Q128,
    Q143, Q146, Q150, Q155), and D4 holds open what `scrollRectIntoView`'s walk computes between one container and the
    next (`mirrors/cm6/view/src/dom.ts:221-232`). Settle such a row by a case or by another reason.
  - the difference needs a client subclass of a class whose kinds are closed in Ferrum: `Decoration`, whose kinds are
    `decoration.ts`'s three (Q161), a class its package's `src/index.ts` does not export, or one whose constructor is
    `private`. A class set closed on any other ground is no reason (a class cm6 exports for clients to extend, such as
    `WidgetType` or `GutterMarker`, is open). A method a client overrides (a widget's `estimatedHeight` or
    `lineBreaks`) may answer differently at each call, and Ferrum calls it where and as often as cm6 reads it (D14),
    so a difference that needs two reads to disagree is a case (Q175).
  - the difference needs a value of an internal reached only through `__test` that cm6's own code never gives it (a
    list of changed ranges out of order): its domain is what cm6's code gives it (D15, Q173).

  A value the page measures (a rectangle, a size, a line height, a scale, a scroll offset, a pointer's coordinates)
  reaches Ferrum as an answer a surface gives through the layout contract (D4) or with an event (D8), computed by its
  own text system. What the runner's Chromium gives, or never gives, is therefore no reason: a size or height of 0, a
  scale other than 1 and a negative coordinate are answers a surface can give (an element not shown, a zoomed view,
  text scrolled above the viewport). Settle such a row by a case the page can make (`font-size: 0`, `display: none`, a
  CSS transform, a scroll) or by the code alone. Whether a size, a height or a scale can be negative, NaN or infinite is
  Q171's, decided with D4: an `equivalent` that rests on that names Q171. Nor is a number's precision: a surface's
  sizes, heights and coordinates are any finite numbers, so a move below a tolerance cm6 tests (the height map's
  `Epsilon`, `mirrors/cm6/view/src/heightmap.ts:153`) and sums that round are answers a surface can give (Q176, Q180).

  Where the domain of an input is unsettled (whether a class is closed, a number's range), raise a question and write
  the row's `equivalent` with the reason it would rest on and the question's id: `--check` then passes, and the
  consultant's answer settles the row (`decoration`'s rows 131 and 136 did so with Q158).

  A noted entry's `equivalent` may cite its note in `raw/<c>-skeleton.jsonl` when the note's reason covers the forced
  side.
- **(c) Unrecorded.** A difference the runner cannot record. Show the run that found the op missing. Write the
  difference as a `golden_note` of the behavior that names the site; that note names the site in backticks with its
  whole path (`` `mirrors/cm6/view/src/<file>.ts:<line>` ``). The row's `golden_note` is that behavior's id.

**Settle unit by unit.** For each unit (or a few whose entries one case settles), write its cases, run your generator
again, show them with `--write`, write its `equivalent` and `golden_note` rows and correct its behaviors; then run
`python3 tools/ledger.py checkpoint '<rows settled, by id; the unit next>'` before you read the next unit. A unit your section cuts by line, or one of more than ten entries, you settle the
same way in groups of a few entries in line order, with a checkpoint after each group. Your context
is compacted only at such a point (from 250,000), and the summary keeps every checkpoint line word for word; a run that
probes every unit before it writes one carries all of it to its first checkpoint (`motion` part 2 read to 264,485
tokens before its first, and read its sources again after a compaction).

A skeleton note that you find untrue you correct or remove, and a behavior then names the entry. A behavior's
`golden_note` that says nothing reaches a site a fixture now reaches is untrue too: correct or remove it, and the
behavior's text says what the fixture shows. `spec_check --chunk` fails on each such note of your chunk, whoever's
fixture reached the site (M125); a site a note only cites as evidence is written without backticks. You write an outcome
into `raw/<c>-mutants.jsonl` only through the tool's `--write`. By hand you write only `equivalent` and `golden_note`.

A result you see outside your rows that no behavior states (a dry run of your generator, a probe of another unit) is a
question, not a case of your run. Keep the program that showed it as a case of a probe file in your chunk's
`oracle/cm6/<c>/` (a `probe-*.ts` committed with your output, as `heights/probe-viewstate-c.ts` holds its cases), and
let the question cite the probe and the case: a run's result reaches a reader only as committed output (Q174's height 0
rests on a dry run nobody kept).

**New fixtures** go in the new generator your section names. Write it only if you write a fixture, and then add it
last to your chunk's list in `order.json`: `spec_check --chunk` regenerates, in a work copy, every generator `order.json`
names, so it checks your fixtures only once the generator is named there, and then fails until they regenerate
exactly. A generator that writes no fixture is not written. `fixtureWriter(path, false)`, ids from
the one after the file's last, header and checklist as `docs/parity/ferrum-view/oracle/cm6/decoration/gen-s4.ts` has
them. A part of a chunk cut in parts writes its own generator and never appends to an earlier part's. A change to an
earlier generator keeps every fixture's id. A fixture's `behaviors` names only your chunk's behaviors and is written by the generator. A behavior you
add after a run goes into the generator, and the generator runs again from `fixtures/<c>.jsonl` cut back to the line
before its first id. Never touch another chunk's line of `order.json`, `raw/<c>-blind.jsonl` or another chunk's files; for another chunk's
row, see "Another chunk's row" in the section "Rows".

**Write:** your chunks' rows of `docs/parity/ferrum-view/raw/behaviors.jsonl`, `raw/positions.jsonl`,
`raw/contracts.jsonl`, `raw/inventory.jsonl` and `raw/tests.jsonl`; `raw/<c>-mutants.jsonl` (`equivalent`,
`golden_note`, and outcomes only through the tool); `raw/<c>-skeleton.jsonl`; `fixtures/<c>.jsonl`;
`oracle/cm6/<c>/`; `raw/<c>-questions.jsonl`.

**Before you report**, both checks pass:
- `python3 tools/spec_mutants.py ferrum-view <c> --check`: give its line per chunk;
- `python3 tools/spec_check.py ferrum-view --chunk <c>`: give its last ten lines.

**Final report:**
- for each entry, by its rows' ids, how you settled it: the fixture that kills the mutant, the `equivalent` and the
  reason it rests on, or the `golden_note` and the run that showed the op missing;
- the behaviors whose text you corrected, and the behaviors and fixtures you added;
- the skeleton notes you changed;
- your questions' ids;
- then the two lines of `CLAUDE.md` "Reporting from a card".

## Second sample fixes: every run

The second sample's verifiers ran a drawn sample of the crate's rows and T8's `equivalent` rows against cm6
(`docs/parity/ferrum-view/raw/verify-sample.json`, outcome rows `docs/parity/ferrum-view/raw/verify-drawn-<n>.jsonl`), and
you fix in your chunks' rows each mismatch they recorded, as S4 item 4 fixed the first sample's.

**Start** with `python3 tools/spec_verify.py ferrum-view mismatches --chunk <c>` for each chunk of your section: your
list, each mismatch under its subject, with its outcome row, its check, its severity, `uncrossed` where the verifier's
case crosses no fixture or probe of the row, and the verifier's whole note. A probe a note names is in its part's
directory under `.scratch/verifier/`: `drawn-1` `a977f20b2520e47b4/`, `drawn-2` `a6190374ea9f5c523/`, `drawn-3` `a8a9f7aff459f6838/`, `drawn-4` `a955963583b2fea7a/`, `drawn-5` `a82736c457467a55c/`, `drawn-6` `a24386ae8460ad164/`.
Then `python3 tools/spec_check.py ferrum-view --chunk <c> --no-run`: before your first edit its one failure is
`order.json` naming your generator, until you write it.

**For every mismatch** of your list, read the note against the row and cm6's code, and run cm6 where the note rests on
a run:
- fix it in the row it names, as the note shows: a behavior's `text` (with its `corrected` entry), `consumer_values`,
  `stack`, `hazards`; a test row (`behaviors`, `class`, `class_reason`); a contract row's fields; an inventory row's
  `does`, `platform`, `used_by` or `used_by_note`;
- a `claims` mismatch marked `uncrossed`, and any other whose note names a result of a run that no fixture records:
  a fixture of that case, built from the probe case the note names, through your generator, the behavior's `text`
  stating what the fixture shows and the fixture in its `fixtures`;
- an `equivalent` mismatch (subject `mutant:<c>:<id>`): high, the verifier's program kills the mutant, so the row is
  settled by a case as the section "Survivors" (a) says, the program made a fixture of your generator and shown
  `killed` with `python3 tools/spec_mutants.py ferrum-view <c> --ids <id> --cut 30 --min-ms 60000 --write`; low,
  correct the row's `equivalent` as the note shows, by a reason the section "Survivors" (b) allows;
- a mismatch on a `disposition` or a `reason`: the consultant's (the list leaves them out); you fix only the other
  fields its note names;
- a mismatch your run of cm6 shows wrong (cm6 does what the row says): no change, and your report gives the run;
- a fix that falls in another chunk's row: "Another chunk's row" in the section "Rows".

Write each mismatch's fix, or a few that one fixture settles, before you read for the next, and run `python3
tools/ledger.py checkpoint '<subjects fixed; the subject next>'` after each.

**New fixtures** go in the generator your section names, which `docs/parity/ferrum-view/oracle/cm6/order.json` already
runs last for your chunk, as the section "Fixtures" says.

**Write:** your chunks' rows of `docs/parity/ferrum-view/raw/behaviors.jsonl`, `docs/parity/ferrum-view/raw/tests.jsonl`,
`docs/parity/ferrum-view/raw/throws.jsonl`, `docs/parity/ferrum-view/raw/contracts.jsonl`,
`docs/parity/ferrum-view/raw/positions.jsonl` and `docs/parity/ferrum-view/raw/inventory.jsonl` (the fields the section
"Rows" gives); `docs/parity/ferrum-view/raw/<c>-mutants.jsonl` (`equivalent`, `golden_note`, outcomes only through the
tool); `docs/parity/ferrum-view/fixtures/<c>.jsonl`; `docs/parity/ferrum-view/oracle/cm6/<c>/`;
`docs/parity/ferrum-view/raw/<c>-questions.jsonl`.

**Before you report**, each passes: `python3 tools/spec_check.py ferrum-view --chunk <c>` for each chunk (give its last
ten lines), `python3 tools/spec_mutants.py ferrum-view <c> --check` (its line per chunk), and `python3
tools/spec_verify.py ferrum-view check` (its first line: the outcome rows still name every subject).

**Final report:** for each mismatch, by its outcome row, what you did (the fields fixed, the fixtures added, the
mutant's new outcome, or the run that shows the note wrong); the behaviors and fixtures you added; your questions' ids;
then the two lines of `CLAUDE.md` "Reporting from a card".

## input, second sample

<!-- refs:planned docs/parity/ferrum-view/raw/input-questions.jsonl -->

**Redoes:** none

- Chunks `input`: 16 mismatches priced: the 7 `mismatches` lists (3 high) and 9 items of the plan row.
- Generator: `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-s2.ts`, ids from F1219.
- Questions: ids from `input-q34`.
- Beside the mismatches:
  - `view.EditContextManager.constructor.B13`'s text marked not ported, as its unit's reason has it
    (`docs/decisions/ferrum-view.md` "2026-12-27 · Q181 and Q182", `sed -n '966,1010p'`).
  - The 8 behaviors of `input` whose `golden_note` names a site in backticks: read each against cm6's code and the
    fixtures that now reach its site, and correct any whose text states the effect of a branch the note says no input
    reaches by the form of the section "Rows" (Q181).

## input, second sample: `DROP` rows

**Redoes:** none

A second `input` run, spawned after `input, second sample` merges (that run started before this section).

- Read only the `equivalent` rows of `raw/input-mutants.jsonl` that rest on `DROP` at lines an open question's Found
  names: 2, 3, 4, 5, 345, 371, 373, 374 (Q128), 226, 227, 228, 751, 752, 753, 754, 768, 769 (Q103), 776 (Q103, Q128),
  580 (Q170). No mismatch list: `spec_verify mismatches` is not run.
- The rule is the one of "Survivors: every run" (b): the `DROP` reason does not hold where an open question puts that
  code's disposition in question or D4 holds it open. For each row: read the questions named and say whether one
  holds the disposition of the lines the forced side changes open, and follow the difference the forced side makes
  to where it is read. A row that fails is settled by a case (`spec_mutants --write`, generator
  `docs/parity/ferrum-view/oracle/cm6/input/gen-fix-s2.ts`, ids after the first run's last) or by another reason; a row
  that holds gets one sentence in its `equivalent` naming the questions read and why they leave its `DROP` in force
  (`docs/decisions/ferrum-view.md` "2026-12-30 · The second sample's `DROP` equivalents").
- Before it reports, `spec_check --chunk input` passes.

## gutter, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/gutter/gen-fix-s2.ts docs/parity/ferrum-view/raw/gutter-questions.jsonl -->

**Redoes:** none

- Chunks `gutter`: 16 mismatches (3 high).
- Generator: `docs/parity/ferrum-view/oracle/cm6/gutter/gen-fix-s2.ts`, ids from F0251.
- Questions: ids from `gutter-q5`.

## render, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/render/gen-fix-s2.ts docs/parity/ferrum-view/raw/render-questions.jsonl -->

**Redoes:** none

- Chunks `render`: 22 mismatches priced: the 13 `mismatches` lists and 9 items of the plan row.
- Generator: `docs/parity/ferrum-view/oracle/cm6/render/gen-fix-s2.ts`, ids from F1056.
- Questions: ids from `render-q30`.
- Beside the mismatches:
  - Row 364 of `docs/parity/ferrum-view/raw/render-mutants.jsonl`: a case built from F1164's program
    (`docs/decisions/ferrum-view.md` "2026-12-27 · Q172, Q174, Q177, Q178 and Q179", `sed -n '921,965p'`).
  - `view.TileUpdate.preserve.render.B11` corrected by the form of the section "Rows" for a branch no input reaches
    (Q181: "2026-12-27 · Q181 and Q182", `sed -n '966,1010p'`).
  - The 7 behaviors of `render` whose `golden_note` names a site in backticks, read and corrected as the item before.
- Beside the mismatches: the `equivalent` rows of `raw/render-mutants.jsonl` that rest on `DROP` at lines an open
  question's Found names: 58 (Q150), 253 (Q144), 260 (Q144, Q168), 398, 403, 404 (Q143). Row 403 is a drawn
  mismatch already in your list.
  The rule is the one of "Survivors: every run" (b): the `DROP` reason does not hold where an open question puts that
  code's disposition in question or D4 holds it open. For each row: read the questions named and say whether one
  holds the disposition of the lines the forced side changes open, and follow the difference the forced side makes
  to where it is read. A row that fails is settled by a case (`spec_mutants --write`) or by another reason; a row that
  holds gets one sentence in its `equivalent` naming the questions read and why they leave its `DROP` in force
  (`docs/decisions/ferrum-view.md` "2026-12-30 · The second sample's `DROP` equivalents").

## heights, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/heights/gen-fix-s2.ts docs/parity/ferrum-view/raw/heights-questions.jsonl -->

**Redoes:** none

- Chunks `heights`: 18 mismatches priced: the 5 `mismatches` lists and 13 items of the plan row.
- Generator: `docs/parity/ferrum-view/oracle/cm6/heights/gen-fix-s2.ts`, ids from F0701.
- Questions: ids from `heights-q18`.
- Beside the mismatches:
  - Rows 323 (two reads of a widget's getter that disagree), 571 and 742 of
    `docs/parity/ferrum-view/raw/heights-mutants.jsonl`: a case each, or each written unrecorded with the run that tried
    (`docs/decisions/ferrum-view.md` "2026-12-27 · Q173, Q175, Q176 and Q180", `sed -n '889,920p'`).
  - Q174's case, in a height map and in a view before its first measure, its cause traced, and
    `view.HeightMapText.replace.B1` and `view.ViewState.constructor.B1` corrected; F0638's throwing site stated in
    `view.ViewState.measure.B15` ("2026-12-27 · Q172, Q174, Q177, Q178 and Q179", `sed -n '921,965p'`).
  - The 6 behaviors of `heights` whose `golden_note` names a site in backticks: read each against cm6's code and the
    fixtures that now reach its site, and correct any by the form of the section "Rows" (Q181).

## tooltip, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-s2.ts docs/parity/ferrum-view/raw/tooltip-questions.jsonl -->

**Redoes:** none

- Chunks `tooltip`: 9 mismatches (1 high).
- Generator: `docs/parity/ferrum-view/oracle/cm6/tooltip/gen-fix-s2.ts`, ids from F0493.
- Beside the mismatches: the `equivalent` rows of `raw/tooltip-mutants.jsonl` that rest on `DROP` at lines an open
  question's Found names: 113, 114 (Q29, Q76), 115, 116, 117, 122, 128 (Q29; `tooltip.ts:272-289` is Q76's Safari
  test, so read Q76 for each). Row 116 is the drawn mismatch already in your list.
  The rule is the one of "Survivors: every run" (b): the `DROP` reason does not hold where an open question puts that
  code's disposition in question or D4 holds it open. For each row: read the questions named and say whether one
  holds the disposition of the lines the forced side changes open, and follow the difference the forced side makes
  to where it is read. A row that fails is settled by a case (`spec_mutants --write`) or by another reason; a row that
  holds gets one sentence in its `equivalent` naming the questions read and why they leave its `DROP` in force
  (`docs/decisions/ferrum-view.md` "2026-12-30 · The second sample's `DROP` equivalents").

## view and extension, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/view/gen-fix-s2.ts docs/parity/ferrum-view/raw/view-questions.jsonl docs/parity/ferrum-view/oracle/cm6/extension/gen-fix-s2.ts docs/parity/ferrum-view/raw/extension-questions.jsonl -->

**Redoes:** none

- Chunks `view`, `extension`: 10 mismatches: view 7 (2 high), extension 3.
- Generator: `docs/parity/ferrum-view/oracle/cm6/view/gen-fix-s2.ts`, ids from F0394; `docs/parity/ferrum-view/oracle/cm6/extension/gen-fix-s2.ts`, ids from F0247.
- Questions: ids from `view-q16`, `extension-q5`.
- Beside the mismatches: `view.cm6.115`'s `does` in `raw/inventory.jsonl` states only the viewport; the flag is also set
  when the visible ranges change other than by mapping with the viewport unchanged (`raw/verify-drawn-4.jsonl` line 80,
  a `reason` row your list leaves out; its probe in `drawn-4`'s directory). Correct the `does` as the note shows; the
  `reason` is already corrected.
- Beside the mismatches: the `equivalent` rows of `raw/view-mutants.jsonl` that rest on `DROP` in `scrollRectIntoView`:
  7, 10, 20, 24, 28 (`dom.ts:141-154`, container finding), 77, 83, 85 (`dom.ts:206-216`), each read for whether the
  forced side's difference reaches what the walk computes between containers (`dom.ts:221-232`, D4) or Q91's
  viewport; and rows 157 (Q85) and 359 (Q152). Rows 24 and 28 are the drawn mismatches already in your list.
  The rule is the one of "Survivors: every run" (b): the `DROP` reason does not hold where an open question puts that
  code's disposition in question or D4 holds it open. For each row: read the questions named and say whether one
  holds the disposition of the lines the forced side changes open, and follow the difference the forced side makes
  to where it is read. A row that fails is settled by a case (`spec_mutants --write`) or by another reason; a row that
  holds gets one sentence in its `equivalent` naming the questions read and why they leave its `DROP` in force
  (`docs/decisions/ferrum-view.md` "2026-12-30 · The second sample's `DROP` equivalents").

## decoration, layer and motion, second sample

<!-- refs:planned docs/parity/ferrum-view/oracle/cm6/decoration/gen-fix-s2.ts docs/parity/ferrum-view/raw/decoration-questions.jsonl docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-s2.ts docs/parity/ferrum-view/raw/layer-questions.jsonl docs/parity/ferrum-view/oracle/cm6/motion/gen-fix-s2.ts docs/parity/ferrum-view/raw/motion-questions.jsonl -->

**Redoes:** none

- Chunks `decoration`, `layer`, `motion`: 6 mismatches: decoration 3, layer 1, motion 2, none high.
- Generator: `docs/parity/ferrum-view/oracle/cm6/decoration/gen-fix-s2.ts`, ids from F0408; `docs/parity/ferrum-view/oracle/cm6/layer/gen-fix-s2.ts`, ids from F0319; `docs/parity/ferrum-view/oracle/cm6/motion/gen-fix-s2.ts`, ids from F0318.
- Questions: ids from `decoration-q11`, `layer-q11`, `motion-q13`.
