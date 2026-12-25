# verifier card: ferrum-view specification, S4 item 3 (@codemirror/view 6.44.3, mirror commit a257380)

Seed: 20261225, drawn at ee803b3 (`docs/parity/ferrum-view/raw/verify-sample.json`). Your part is the section your
assignment names: the items drawn of your chunks (a *drawn* run), or the contract rows, `DROP` rows and coverage sites
of your chunks (a *contracts* run). You wrote none of these rows; if you did, stop and say so.

Checks: `docs/workflow/specification.md` §8 item 3, for your part's kind; your section says what each check reads.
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

## drawn 1 (pilot): decoration, extension

**Redoes:** none

Part `drawn-1`. The items drawn: decoration `view.cm6.127`, `view.cm6.132`, `view.cm6.212`, `view.cm6.287`;
extension `view.cm6.098`, `view.cm6.103`, `view.cm6.114`, `view.cm6.117`, `view.cm6.272` (9 items, 28 behaviors).

For each item, one row of each check, subject the item id:
- `disposition`: the facts its disposition rests on, `used_by` (each entry, and any user it lacks: grep the mirrored
  packages under `mirrors/cm6/`) and `platform`, against the code;
- `tests`: the classification of each row of `raw/tests.jsonl` whose `behaviors` names one of the item's, against the
  test's body (compare bodies, not names); `ok` with "no test" when none names it;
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

This run is the pilot: in your final report, give for each item the tokens it took as you can read them, or the order
you read the items in, so that the next runs' figures can be fitted.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind drawn --chunk decoration --chunk extension`
passes (82 subjects owed).

## contracts: view, heights, decoration, extension, with the DROP rows

**Redoes:** none

Part `contracts-3`. Every contract row of the chunks `view`, `heights`, `decoration` and `extension` (63); the 11
`DROP` rows (`view.cm6.008`, `view.cm6.009`, `view.cm6.010`, `view.cm6.011`, `view.cm6.033`, `view.cm6.034`,
`view.cm6.047`, `view.cm6.078`, `view.cm6.083`, `view.cm6.086`, `view.cm6.087`); the coverage sites
`mirrors/cm6/view/src/browser.ts:19`, `:21`, `:27`, `:29` and `mirrors/cm6/view/src/dom.ts:309`.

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

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind contracts --drop --chunk view --chunk heights --chunk decoration --chunk extension`
passes (79 subjects owed).

## contracts: render

**Redoes:** none

Part `contracts-render`. Every contract row of the chunk `render` (22) and the coverage site
`mirrors/cm6/view/src/tile.ts:231`. Each is read as the section "contracts: view, heights, decoration, extension, with
the DROP rows" says for a contract row and a coverage site.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind contracts --chunk render` passes (23
subjects owed).

## contracts: input

**Redoes:** none

Part `contracts-input`. Every contract row of the chunk `input` (42) and the coverage sites
`mirrors/cm6/view/src/input.ts:790`, `:794`, `:795`, `:796`, `:797`, `:860`, `:865`, `:866`, `:867`, `:868`. Each is
read as the section "contracts: view, heights, decoration, extension, with the DROP rows" says for a contract row and
a coverage site.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind contracts --chunk input` passes (52
subjects owed).

## contracts: layer, tooltip, gutter, motion

**Redoes:** none

Part `contracts-4`. Every contract row of the chunks `layer`, `tooltip`, `gutter` and `motion` (69). Each is read as
the section "contracts: view, heights, decoration, extension, with the DROP rows" says for a contract row.

**Before you report:** `python3 tools/spec_verify.py ferrum-view check --kind contracts --chunk layer --chunk tooltip --chunk gutter --chunk motion`
passes (69 subjects owed).
