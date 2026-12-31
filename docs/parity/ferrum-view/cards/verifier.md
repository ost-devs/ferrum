# verifier card: ferrum-view specification, the design's facts (@codemirror/view 6.44.3, mirror commit a257380)

Your assignment is the section below: the check of `docs/workflow/specification.md` §8 item 7, ordered by
`docs/parity/ferrum-view/plan.md` "Runs ordered", *Design facts*. You wrote none of the texts you check; if you did,
stop and say so. The mechanical checks (`docs/workflow/specification.md` §8 item 1) are the orchestrator's: do not
repeat them or write scripts for them.

Run probes from the repository root: `npx tsx --tsconfig .harness/view/tsconfig.json <file>.ts` (a `.mts` file for
top-level `await`). Import cm6 as `"@codemirror/view"` and `"@codemirror/state"`, helpers as `"@harness/lib"`
(`tools/cm6/oracle-lib.ts`). A probe that needs a document runs in the page with
`npx tsx --tsconfig .harness/view/tsconfig.json tools/cm6/page_probe.ts <probe file> [linux|mac|windows]` (its header
says what a page probe is; the platforms the runner sets: `tools/cm6/browser.ts`, its header); write no runner of your
own. The page runs a fake clock (`tools/cm6/browser.ts`, `CLOCK`): a probe that waits on real time uses
`__ferrumClock.real.setTimeout`. Keep probes and working files under `.scratch/design-facts/`.

## Design facts

<!-- refs:planned docs/parity/ferrum-view/raw/verify-design/outcomes.jsonl -->

**Redoes:** none

**The sample.** `docs/parity/ferrum-view/raw/verify-design/sample.json`: 40 units, each with its `subject` and its
`text` as they stood at the file's `commit`. `design:<n>` is line n of `docs/parity/ferrum-view/design.md` at that
commit; `decision:<id>` is the `decision` of a row of `docs/parity/ferrum-view/raw/decisions.jsonl`. Check the text the
sample holds; read the section around a `design:` unit only for what its words refer to.

**What a statement is.** For each unit, list each statement it makes of what cm6, a browser or a mirrored package does.
What it orders Ferrum to do is no such statement, unless it says that this is what cm6 does. A unit that makes none, and
holds no order of the next paragraph's kind, gets one row `none`.

**The orders.** An order of the unit to the core or to a surface that holds under a condition or for a class is read too. List the
kinds of case it can meet, from cm6's code and from the contract: a change before, inside, across, at an edge of and over the whole
of the range the order speaks of; an update refused; a panic; each source of the event (key, press, touch, system menu, assistive
program); a view not editable or without the focus. Then say which of them the unit, or the section it points to, leaves without an
answer or answers wrongly. One row for the order, whose `claim` is the kinds listed: `mismatch` where one is left, high where the
person editing would lose text, a selection or a way in. Two orders of this design were written from one case and failed on others: a
marked text each surface was to move by the orders it gets, which it cannot do when the window is written anew; and a selection the
platform makes, answered for a mouse press and for no other source (`docs/decisions/method.md` "2026-12-31 · The interval review
before *Design facts*").

**How each is checked.** Against the source, or by a run of your own on cm6, for every case the statement covers:
- a rule stated for a class (every button, any press, each method, nothing reads) is run on a case of each kind the code
  tells apart: read the code for the kinds first, then run one of each;
- an equality with a function's result compares every field of that result, not the ones the unit names;
- a statement of what a browser does is run in the page, since no mirrored source shows it;
- the unit's own citation is read, and does not settle the statement. A fixture that records exactly the case may be
  the evidence, by its id and the output read.

Four statements of this design that a run was later ordered on were wrong or wider than their evidence, each in one of
these ways: a press kept "for the primary button alone" that holds for the others too; a range said to equal
`rangeForClick`'s, whose ends are equal and whose `undirectional` mark is not; a query that "fails while a scroll target
lies past the end", which fails only while a measure is scheduled; a mutant said to survive that a fixture kills
(`docs/decisions/method.md` "2026-12-31 · The interval review before S5 call 15", point 2).

**Write:** `docs/parity/ferrum-view/raw/verify-design/outcomes.jsonl`, one line per statement or order, appended as each unit is
settled: `{"subject", "claim", "outcome": "ok"|"mismatch"|"none", "severity", "evidence"}`. `claim` is the statement in
one sentence, with the cases it covers; `evidence` is your run's command and output, or the `file:line` read with what
it shows; `severity` only on a mismatch, which also says what the unit says and what cm6 shows. High: Ferrum would
behave differently or lack a behavior, or a decision rests on a false fact (a missing or wrong behavior, a wrong value).
Low: everything else (wording, a citation's line, a note, a link). A statement wider than what holds is a mismatch, its
severity by the case left out. You write no other committed file and fix nothing.

**Before you report:** `python3 tools/spec_verify.py ferrum-view design-check` passes.

**Final report:** what that check prints; every high mismatch with its subject, and the low ones that share a cause; the
probes worth keeping, by path, and what each would record; the statements you could not settle and why; then the two
lines of `CLAUDE.md` "Reporting from a card".
