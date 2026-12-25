# verifier card: ferrum-view specification, S4 item 3 (@codemirror/view 6.44.3, mirror commit a257380)

Seed: 20261225, drawn at ee803b3 (`docs/parity/ferrum-view/raw/verify-sample.json`). Your part is the section your
assignment names: the items drawn of your chunks (a *drawn* run), or the contract rows, `DROP` rows and coverage sites
of your chunks (a *contracts* run). You wrote none of these rows; if you did, stop and say so.

Checks: `docs/workflow/specification.md` §8 item 3, for your part's kind: the section "Drawn runs: the checks" or
"Contracts runs: the checks" says what each check reads, and your run's section names your subjects.
Item 1 already ran (`python3 tools/spec_check.py ferrum-view`, passing at ee803b3: 4,668 fixtures replay with 0 outputs differing, the 10 chunks regenerate identical, 586 unreached sites with 0 without a reason, 394 test rows classified); do not repeat it or write scripts for it.
Item 2 (a blind list per chunk, matched against the rows by running cm6) also ran: your checks are what neither shows.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for
top-level `await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"`
(`tools/cm6/oracle-lib.ts`). A probe that needs a document runs in the page with
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header
says what a page probe is; the platforms the runner sets: `tools/cm6/browser.ts`, its header); write no runner of your
own. Keep probes and working files under your `.scratch/` directory.

The rows, joined, under `docs/parity/ferrum-view/`: `raw/inventory.jsonl` (`disposition`, `reason`, `does`,
`platform`, `used_by`, `used_by_note`), `raw/behaviors.jsonl` (`text`, `cm6`, `hazards`, `stack`, `consumer_values`,
`fixtures`, `golden_note`), `raw/tests.jsonl` (`class`, `class_reason`, `behaviors`), `raw/contracts.jsonl`
(`item_id`, `units`, `question`, `logic`, `fake`, `via`, `kept`), `raw/functions.jsonl` (each unit's lines, its
platform reads `dom` and `untyped`, its `calls` and `values`), `fixtures/<chunk>.jsonl`, `verification.md`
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
- `disposition`: the facts its disposition rests on, against the code: `platform`, and `used_by`, which is the
  checker's list (`tools/cm6/used_by.cjs`), so read its `used_by_note` and grep the mirrored packages under
  `mirrors/cm6/` for a user the list lacks;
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

## Contracts runs: the checks

For each contract row, one `contract` row, read against the code of the units the row names (`raw/functions.jsonl`
gives their lines and platform reads):
- its `question`, against each platform read of those units, which it or another row naming the unit asks;
- its `logic`, against the lines that use each answer;
- its `fake`, against the question;
- each `via` entry at the unit's code: the outcome row's `via` gives for each entry of the row's own `via` how the unit
  reaches it: `call` (a call at the unit), `value` (a function handed on and called elsewhere: name in the note the
  call that reaches the platform, as `mirrors/cm6/view/src/tooltip.ts:308` does for `windowSpace`), `argument` (an
  instance passed where its class's members may run), `override` (a call of a base member an override may run),
  `other`. An entry that is no call at the unit is a mismatch where the row's question says the platform is asked
  there: high when the place the platform is asked is then wrong (a false fact under the geometry contract S5 decides from
  these rows, `docs/foundation/ferrum-foundation.md` §6), low for wording;
- a row with `kept: false`: whether any kept code reads what its units reach (a unit wrongly written so hides a
  question from that contract or from the input contract).

For each `DROP` row, one `drop` row: read against the premise its disposition records, not re-derived; `used_by` is
the checker's list, so read only the row's `used_by_note` and `platform`. For each coverage site, one `coverage` row,
subject `coverage:<file>:<line>`: its reason in `verification.md` `## Coverage`, against the code and the runner's
platforms it cites (a wrong "no input reaches" hides a missing behavior).

## drawn 2: gutter, heights

**Redoes:** none

Part `drawn-2`. The items drawn: gutter `view.cm6.245`, `view.cm6.261`, `view.cm6.315`, `view.cm6.329`, `view.cm6.333`; heights `view.cm6.021`, `view.cm6.136`, `view.cm6.154`, `view.cm6.156` (9 items, 47 behaviors). Each is checked as the section "Drawn
runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk gutter --chunk heights` passes (101 subjects owed).

## drawn 3: input, layer

**Redoes:** none

Part `drawn-3`. The items drawn: input `view.cm6.138`, `view.cm6.186`, `view.cm6.216`; layer `view.cm6.199`, `view.cm6.201`, `view.cm6.301` (6 items, 40 behaviors). Each is checked as the section "Drawn
runs: the checks" says. The fixtures of `input` run in the browser page: rerun them with page probes.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk input --chunk layer` passes (76 subjects owed).

## drawn 4: motion, render

**Redoes:** none

Part `drawn-4`. The items drawn: motion `view.cm6.044`, `view.cm6.060`, `view.cm6.170`; render `view.cm6.079`, `view.cm6.147`, `view.cm6.298` (6 items, 30 behaviors). Each is checked as the section "Drawn
runs: the checks" says. The fixtures of `render` run in the browser page: rerun them with page probes.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk motion --chunk render` passes (66 subjects owed).

## drawn 5: tooltip, view

**Redoes:** none

Part `drawn-5`. The items drawn: tooltip `view.cm6.217`, `view.cm6.222`, `view.cm6.235`; view `view.cm6.018`, `view.cm6.061`, `view.cm6.090`, `view.cm6.195` (7 items, 58 behaviors). Each is checked as the section "Drawn
runs: the checks" says.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk tooltip --chunk view` passes (100 subjects owed).

## contracts: layer, tooltip, gutter, motion

**Redoes:** none

Part `contracts-4`. Every contract row of the chunks `layer`, `tooltip`, `gutter` and `motion` (69). Each is read as
the section "Contracts runs: the checks" says for a contract row.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind contracts --chunk layer --chunk tooltip --chunk gutter --chunk motion`
passes (69 subjects owed).
