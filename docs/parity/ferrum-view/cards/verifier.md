# verifier card: ferrum-view specification, S4 second sample (@codemirror/view 6.44.3, mirror commit a257380)

Seed: 20261227, drawn at c90c0fd9 (`docs/parity/ferrum-view/raw/verify-sample.json`), from the items the first
sample (seed 20261225, now under `docs/parity/ferrum-view/raw/verify-1/`) did not draw, with ⌈10%⌉ of each chunk's
`survived` mutant rows that carry an `equivalent` (`docs/workflow/specification.md` §8 item 5; `docs/parity/ferrum-view/plan.md`,
the row "S4, second sample"). Every run is a *drawn* run: your part is the section your assignment names, the items
and mutant rows drawn of its chunks. You wrote none of these rows; if you did, stop and say so.

Checks: `docs/workflow/specification.md` §8 item 3, for a drawn run: the section "Drawn runs: the checks" says what
each check reads, and your run's section names your subjects.
Item 1 already ran (`python3 tools/spec_check.py ferrum-view`, passing at 8151bdf5: every chunk's fixtures replay with 0 outputs differing, the 10 chunks regenerate identical, 0 coverage sites without a reason); do not repeat it or write scripts for it.
Item 2 (a blind list per chunk, matched against the rows by running cm6) also ran: your checks are what neither shows.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for
top-level `await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"`
(`tools/cm6/oracle-lib.ts`). A probe that needs a document runs in the page with
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header
says what a page probe is; the platforms the runner sets: `tools/cm6/browser.ts`, its header); write no runner of your
own. The page runs a fake clock (`tools/cm6/browser.ts`, `CLOCK`): a probe that waits on real time uses
`__ferrumClock.real.setTimeout`. Keep probes and working files under your `.scratch/` directory.

The rows, joined, under `docs/parity/ferrum-view/`: `raw/inventory.jsonl` (`disposition`, `reason`, `does`,
`platform`, `used_by`, `used_by_note`), `raw/behaviors.jsonl` (`text`, `cm6`, `hazards`, `stack`, `consumer_values`,
`fixtures`, `golden_note`), `raw/tests.jsonl` (`class`, `class_reason`, `behaviors`), `raw/contracts.jsonl`
(`item_id`, `units`, `question`, `logic`, `fake`, `via`, `kept`), `raw/functions.jsonl` (each unit's lines, its
platform reads `dom` and `untyped`, its `calls` and `values`), `fixtures/<chunk>.jsonl` (fixture ids are per chunk: input's F0080 is not layer's), `verification.md`
`## Coverage`; each row carries its `chunk`. A contract row is keyed `contracts:<chunk>:<n>`, its 1-based place among
its chunk's rows in `raw/contracts.jsonl`. The decisions in force: `.claude/rules/decisions.md`.

**Write only** `docs/parity/ferrum-view/raw/verify-<part>.jsonl`, `<part>` the name your section gives: one row per
subject and check, as the docstring of `tools/spec_verify.py` gives it. A mismatch's `note` says what the row says,
what cm6 shows (`file:line`, or the run with its command and output) and why its severity: high when Ferrum would
behave differently or lack a behavior, or a decision would rest on a false fact (a missing or wrong behavior, a wrong
value, a false fact under a disposition or a question); low for everything else (wording, a citation's line, a note,
a link). An `ok` row's `note` says what you read or ran. You write no other file of the crate: a mismatch is the
whole of your finding, and item 4 fixes it.

**Final report**: what the check your section names prints, the five mismatches that matter most with their
subjects, and the cases you ran that no fixture or probe of the rows crossed; then the two lines of `CLAUDE.md`
"Reporting from a card".

## Drawn runs: the checks

For each item, one row of each check, subject the item id:
- `disposition`: the facts its disposition rests on, against the code: `platform`, and its users. The checker's
  list of every reference is `raw/used_by.jsonl`; the inventory row's `used_by` holds only what the checker could not
  see, with `used_by_note`: read those, and grep the mirrored packages under `mirrors/cm6/` for a user neither lists;
- `tests`: the classification of each row of `raw/tests.jsonl` whose `behaviors` names one of the item's, against the
  test's body (compare bodies, not names; the classes: `docs/workflow/specification.md` §6); `ok` with "no test" when none names it;
- `stack`: each stack note of its behaviors, against the code: a mechanism that exists because of cm6's stack, not
  the editor's need;
- `consumers`: each consumer value of its behaviors, with its citation, against the package that passes it;
- `reason`: its `reason` text; where the same text (or the same sentence) is on other rows, read it against every row
  that carries it, and name the rows in the note;
- `rerun`: three fixtures its behaviors cite (all, if fewer), run with your own calls to cm6, not through the chunk's
  generator or interpreter (`oracle/cm6/<chunk>/`); a fixture whose recorded output your run does not give is a
  mismatch.

For each behavior of these items, one `claims` row, subject the behavior id: each case its `text` states a result for
(a "never", an "always", "in one set or in two", a "therefore") against the fixtures and probe cases it cites. A case
none of them crosses, not marked as a deduction, is run: a wrong result is a high mismatch, an unmarked right one low,
and either sets `uncrossed: true`. Such a mismatch's `note` also says which fixture of the chunk gives cm6's result for the case, or that none does. (`view.getIsolatedRanges.extension.B3` stated for every pair of marks what its
cases showed for touching ones.)

For each drawn mutant, one `equivalent` row, subject `mutant:<chunk>:<id>`, a `survived` row of
`docs/parity/ferrum-view/raw/<chunk>-mutants.jsonl` (`{id, file, line, kind, symbol, entry, op, outcome, fixture,
reached, equivalent}`; its `op` is the forced outcome, from the operators in the header of `tools/cm6/mutate.cjs`).
Read its `equivalent` against the code it names and against the forced side. The reasons that qualify are those of
`docs/parity/ferrum-view/plan.md`'s row "S4, survivors" (b), as `docs/parity/ferrum-view/cards/spec-auditor.md`
"Survivors: every run" states them with their domain: an input counts only if Ferrum's types can express it (D12);
an internal member takes the values cm6's own code gives it (D15); a client's widget may answer differently at each
read; a surface's numbers have no granularity. A noted entry's `equivalent` may cite its note in
`raw/<chunk>-skeleton.jsonl`. The reason holds: `ok`, the note saying what you read. It does not hold and an input in
that domain gives a different result under the mutant: write the program, show it with
`python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --fixtures <your file>` (the program as a fixtures file
under your `.scratch/` directory; the tool's docstring gives its form), and the mismatch is high. It does not hold but
no such input is found: low, the note saying what the reason misses.

## drawn-1: input

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-1.jsonl -->

**Redoes:** none

Part `drawn-1`. Chunk `input`: the items `view.cm6.056`, `view.cm6.082`, `view.cm6.215`, with every behavior of each; the mutant rows 32, 164, 194, 227, 242, 328, 373, 426, 610, 754 of `docs/parity/ferrum-view/raw/input-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk input` passes (63 subjects owed).

## drawn-2: gutter, motion

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-2.jsonl -->

**Redoes:** none

Part `drawn-2`. Chunk `gutter`: the items `view.cm6.260`, `view.cm6.267`, `view.cm6.316`, `view.cm6.317`, `view.cm6.330`, with every behavior of each; the mutant rows 163 of `docs/parity/ferrum-view/raw/gutter-mutants.jsonl`. Chunk `motion`: the items `view.cm6.030`, `view.cm6.165`, `view.cm6.166`, with every behavior of each; the mutant rows 290, 640 of `docs/parity/ferrum-view/raw/motion-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk gutter --chunk motion` passes (98 subjects owed).

## drawn-3: render, layer

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-3.jsonl -->

**Redoes:** none

Part `drawn-3`. Chunk `render`: the items `view.cm6.075`, `view.cm6.140`, `view.cm6.264`, with every behavior of each; the mutant rows 34, 58, 144, 207, 230, 269, 379, 403, 590 of `docs/parity/ferrum-view/raw/render-mutants.jsonl`. Chunk `layer`: the items `view.cm6.198`, `view.cm6.205`, `view.cm6.209`, with every behavior of each; the mutant rows 54, 203 of `docs/parity/ferrum-view/raw/layer-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk render --chunk layer` passes (72 subjects owed).

## drawn-4: decoration, extension

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-4.jsonl -->

**Redoes:** none

Part `drawn-4`. Chunk `decoration`: the items `view.cm6.126`, `view.cm6.130`, `view.cm6.213`, `view.cm6.289`, with every behavior of each; the mutant rows 46, 136 of `docs/parity/ferrum-view/raw/decoration-mutants.jsonl`. Chunk `extension`: the items `view.cm6.100`, `view.cm6.112`, `view.cm6.113`, `view.cm6.115`, `view.cm6.174`, with every behavior of each; the mutant rows 15, 25, 299 of `docs/parity/ferrum-view/raw/extension-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk decoration --chunk extension` passes (89 subjects owed).

## drawn-5: heights, view

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-5.jsonl -->

**Redoes:** none

Part `drawn-5`. Chunk `heights`: the items `view.cm6.019`, `view.cm6.025`, `view.cm6.155`, `view.cm6.158`, with every behavior of each; the mutant rows 81, 184, 245, 364, 671, 710, 715, 779 of `docs/parity/ferrum-view/raw/heights-mutants.jsonl`. Chunk `view`: the items `view.cm6.045`, `view.cm6.046`, `view.cm6.062`, `view.cm6.073`, with every behavior of each; the mutant rows 24, 28, 363 of `docs/parity/ferrum-view/raw/view-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk heights --chunk view` passes (78 subjects owed).

## drawn-6: tooltip

<!-- refs:planned docs/parity/ferrum-view/raw/verify-drawn-6.jsonl -->

**Redoes:** none

Part `drawn-6`. Chunk `tooltip`: the items `view.cm6.218`, `view.cm6.236`, `view.cm6.242`, with every behavior of each; the mutant rows 116, 402, 407 of `docs/parity/ferrum-view/raw/tooltip-mutants.jsonl`. Each is read as the section "Drawn runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk tooltip` passes (28 subjects owed).
