# verifier card: ferrum-view specification, S4 item 3 (@codemirror/view 6.44.3, mirror commit a257380)

Seed: 20261225, drawn at ee803b3 (`docs/parity/ferrum-view/raw/verify-sample.json`). Your part is the section your
assignment names: the items drawn of your chunks (a *drawn* run), or the contract rows, `DROP` rows and coverage sites
of your chunks (a *contracts* run). You wrote none of these rows; if you did, stop and say so.

Checks: `docs/workflow/specification.md` §8 item 3, for your part's kind: the section "Drawn runs: the checks" says
what each check reads, and your run's section names your subjects.
Item 1 already ran (`python3 tools/spec_check.py ferrum-view`, passing at ee803b3: 4,668 fixtures replay with 0 outputs differing, the 10 chunks regenerate identical, 586 unreached sites with 0 without a reason, 394 test rows classified); do not repeat it or write scripts for it.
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
and either sets `uncrossed: true`. (`view.getIsolatedRanges.extension.B3` stated for every pair of marks what its
cases showed for touching ones.)

## Survivors' pilot: the equivalent rows

<!-- refs:planned docs/parity/ferrum-view/raw/verify-mutants-pilot.jsonl -->

**Redoes:** none

This run is not item 3's. The S4 survivor runs of `decoration` and `extension` settled T8's surviving mutants
(`docs/parity/ferrum-view/plan.md`, the row "S4, survivors"), and you read each `equivalent` they wrote against cm6's
code. Your subjects are every `survived` row with an `equivalent` in `docs/parity/ferrum-view/raw/decoration-mutants.jsonl`
(ids 22, 34, 46, 53, 57, 83, 123, 131, 136, 155, 207, 210, 221) and `docs/parity/ferrum-view/raw/extension-mutants.jsonl` (ids
3, 4, 8, 9, 10, 12, 14, 15, 17, 21, 25, 27, 29, 65, 88, 133, 278, 297, 298, 299, 309). A row is `{id, file, line, kind, symbol, entry, op, outcome, fixture, reached, equivalent}`. Its
`op` is the forced outcome, from the operators in the header of `tools/cm6/mutate.cjs`. The mutated code is the copy
under `.scratch/patches/ferrum-view/mutants-<chunk>/`, where each mutant is on when `__fm` holds its id.

The reasons that qualify an `equivalent`, from the plan's row:
- both sides give one result: the lines where they meet are named;
- the side only does work that no output reads;
- the difference is JavaScript's alone (`undefined` where `null`, which no reader tells apart, D11 (c));
- the difference is only in code disposed `DROP`, with the disposition named.

A noted entry's `equivalent` may cite its note in `raw/<chunk>-skeleton.jsonl` when the note's reason covers the forced
side. An input counts only if Ferrum's types can express it (D12). For `MatchDecorator`'s `maxLength`, that means 0 or
more (`docs/decisions/ferrum-view.md` "2026-12-26 · Q158"), so a negative, fractional, NaN or `null` value kills
nothing.

**For each row**, read its `equivalent` against the code it names and against the forced side. Then write one row to
`docs/parity/ferrum-view/raw/verify-mutants-pilot.jsonl`, as the docstring of `tools/spec_verify.py` gives it:
`{"part": "mutants-pilot", "subject": "mutant:<chunk>:<id>", "check": "equivalent", "outcome", "severity", "note"}`.
- **The reason holds:** the row is `ok`. Its note says what you read.
- **The reason does not hold**, and there is an input in D12's domain whose result differs under the mutant:
  1. write that input as a program through the chunk's interpreter (`docs/parity/ferrum-view/oracle/cm6/<chunk>/interp.ts`), with `fixtureWriter` from `"@harness/lib"`, into a file of your `.scratch/` directory;
  2. show the kill with `python3 tools/spec_mutants.py ferrum-view <chunk> --ids <id> --fixtures <that file>`, a trial that leaves the committed rows alone, whose rows go to `.scratch/mutants/ferrum-view-<chunk>/rows.jsonl`;
  3. the row is a `high` mismatch. Its note gives the program, the command and the outcome `killed`.
- **The reason does not hold**, but no input in the domain tells the sides apart: the row is a `low` mismatch, and its note says which reason does hold.

**Write only** `docs/parity/ferrum-view/raw/verify-mutants-pilot.jsonl`, plus your `.scratch/` directory. Before you
report, check that the file has one row per subject.

**Final report:**
- the count of rows by outcome and severity;
- each kill shown, with its program and command;
- each low, with the reason that does hold;
- then the two lines of `CLAUDE.md` "Reporting from a card".
