# Implementation stage

Implements a crate from its approved specification so that every in-scope item behaves as cm6 does, shown by checks whose expected values come from cm6 and that the code's author cannot change. Checked afterwards by `docs/workflow/conformance.md`. Roles and decisions: `docs/workflow/README.md`. Code, test and annotation rules: `.claude/rules/rust-crates.md`; this brief does not repeat them.

This brief holds only what is true of every crate (§1, §2, §4–§7). How one crate is implemented is not written here in advance: the consultant derives it from that crate's specification and writes it as the "Implementation" section of `docs/parity/<crate>/plan.md` (§3). The Rust design the code follows is `docs/parity/<crate>/design.md`.

---

## 1. Preconditions

Code for a crate starts only when all four hold, the last one for the code it names:

1. Its specification is approved by the consultant (`specification.md` §9 S5), its design (`design.md`) is written, and `plan.md` has its "Implementation" section (§3).
2. Every decision the crate's design rests on is in force. A decision still in a draft for the maintainer is not; the draft names the items that wait on it, the orchestrator lists them in `docs/progress/<crate>.md`, and only they wait.
3. The crates below it are conformant for the capabilities it needs (`raw/xc.jsonl`). An item that needs a missing capability is `BLOCKED` and listed; it is never approximated.
4. Where the sample of the design found two units or more with a high mismatch (`specification.md` §8 item 7), each section of `design.md` is read whole, and what that found is corrected, before the first step that writes code from it. The plan says which set of sections comes before which step.

## 2. What holds for every crate

Each line is here because parity could not be shown without it. A crate's plan may change anything else.

1. **The specification is the work list.** Implement the approved in-scope items and nothing else. A behavior the specification missed is added to `raw/behaviors.jsonl`, with its cm6 `file:line`, a fixture and the key `added` (`specification.md` §4), and is then covered like every other behavior (item 5).
2. **Nothing diverges silently, and nothing is improved silently.** An item carrying a cm6 name either behaves like cm6 or carries an approved deviation or an adopted improvement (`.claude/rules/decisions.md` D16) with its annotation. A worker that sees a way to do better than cm6 reports it as a question and implements what cm6 does; the consultant records it in `raw/improvements.jsonl` and decides its moment (`docs/workflow/README.md` §1).
3. **Same behavior, Rust's means.** A mechanism cm6 needs only because of its stack may be replaced when that serves a Ferrum goal. The crate's design lists such native opportunities. The checks of item 5 show the behavior is unchanged. A change in observable behavior or public API is a question for the consultant.
4. **Expected values come from cm6, and the code's author cannot touch them.** Every expected value is a fixture's output or a cm6 test's literal, never a value taken from the Rust code. Where an adopted improvement changes one, the value is the output of cm6 with the improvement's patch applied (`fixtures/improved/<row id>.jsonl`, or the list of the patch the crate's design names, each written by the tool), or the standard's test data the row names. Whoever writes a unit's code does not write or edit its tests, its fixtures or the replayer's comparison: `.claude/hooks/guard.py` blocks the `implementer` from writing under `crates/*/tests/` and `docs/parity/*/fixtures/`. Tests are written from the specification and cm6 by a context that has not seen the code, are committed before the code they check, and are shown to fail against the skeleton: a check that passes with no implementation checks nothing.
5. **Every behavior is named by a check that runs.** One of: a fixture replayed against the crate (the fixture's `behaviors` names it; the replayer reports per behavior); a ported cm6 test; a written test with a `// covers: <id>` line. A behavior with none is reported, never left. A `// covers:` line names behavior ids, and beside them, or alone for a rule cm6 does not have, the decision the test checks: a row of `raw/decisions.jsonl` or `raw/improvements.jsonl`, or the id of an entry of `.claude/rules/decisions.md` that has no row (D17's bound, D1's boundary); a decision id names no behavior. A behavior id goes on the line only where the test asserts that behavior on its whole input class and observable result (`docs/workflow/conformance.md` G2, reading check); a test of one case of it names only the decision that case checks, if one does, and the behavior stays named by the checks that assert it whole. A behavior every fixture of which a decision leaves out of the replay has no check that asserts it whole but the written test of that decision on its inputs: that test names the behavior, and asserts the decided result on every part of the behavior's input class that Ferrum's types can hold, and every part of the result Ferrum still observes. The comparison against the patched cm6 (`conformance.md` G4) checks the decision's patch; it does not run with the suite, so it names no behavior (Q188). A card that prescribes `// covers:` ids follows the same rule (M50), and after the hand-off `impl_check tree` shows a behavior a dropped id leaves unnamed (M52).
6. **A question stops only what depends on it.** Workers report questions. The orchestrator queues them in `docs/parity/<crate>/questions.md` and continues with the rest.

## 3. The procedure is the crate's own

The consultant writes the "Implementation" section of `plan.md` at S5, after reading what the specification produced, not from a template. An order of steps fixed before a crate's specification exists was wrong twice for `ferrum-state`: it asked for one hand-written test per behavior, where 627 of the 799 test rows only restate a fixture, and it assumed one replayer could read every fixture, where 3,015 of 4,950 record their call as JavaScript text (`docs/workflow/learnings.md` W39, W40). The section settles, each with its reason:

- **Units of work and their order**: what is implemented together and in which sequence. A unit follows the crate's dependencies and need not be one cm6 source file.
- **Who does what, in which context**: which steps a unit has, which agent runs each, what each reads and may write, and which steps share a context. Item 4 of §2 bounds it; nothing else does.
- **The test architecture**: which behaviors the fixture replay covers and how the replayer reads each chunk's fixtures; which cm6 tests are ported by hand; which behaviors need a written test (identity, hazards, cost) and why a fixture cannot show them; the fakes.
- **The readings of the design** still owed (§1 item 4), each before its step.
- **Effort and token budget per step** (`docs/workflow/README.md` §5 "Effort", "Stop-loss").
- **The pilot.** The first unit is run as a measurement: tokens per step, checks that failed and at which attempt, questions raised, what each card lacked or carried unused. The consultant reads it and adjusts the section before the other units start.
- **The hand-off checks** of §7 that apply, and any the crate adds.

The orchestrator writes each worker's card from that section (`docs/workflow/README.md` §2), and records each run in the ledger (`docs/workflow/README.md` §5). What a crate's section shows to hold beyond that crate is moved here by the consultant after its conformance, so the next crate starts from it.

## 4. Contract-first items

An item disposed `CONTRACT` needs the trait it asks through before its code: the layout contract (D4) in `ferrum-view`, the syntax abstraction (D3) in `ferrum-language`. A command that receives a view needs none of its own: it is tested on an `EditorView` over the fake surface (D5).

1. The consultant designs the trait and its deterministic fake from `raw/contracts.jsonl`, and records them in the crate's design.
2. The trait is written in the skeleton. The fake is written by a `test-writer`, since the code's author may write no check (§2 item 4), at the step the plan names, before the first check that runs on it. Each method's doc comment lists the cm6 call sites it replaces (`file:line`).
3. A question found while writing them goes to the consultant (`CLAUDE.md` "Raising a question").
4. `NEEDS LAYOUT` and `NEEDS GRAMMAR` tests run against the fake or against the grammar decided in D3.

## 5. Tests

- No wall-clock time or randomness without a recorded seed. Time-dependent behavior (history grouping, `Transaction.time`) uses explicit times.
- Expected values that differ from cm6 for a decided cause (the unit of D1, the separators of D2, the grammar of D3) are computed from the fixture's stored text, never typed by hand. The cause is written next to the assertion.
- Test helpers mirror cm6's, as `raw/tests.jsonl` specifies them, and have tests of their own.
- The fixture replayer reads `docs/parity/<crate>/fixtures/*.jsonl`, runs each recorded input, maps positions between UTF-16 and the D1 unit using the stored text, compares the whole output exactly, and reports its result per fixture and per behavior. What it does not compare is only what the crate's `design.md` says has no counterpart in Ferrum (an input Rust's types exclude, an identity or internal of cm6, the calls a row of `raw/decisions.jsonl` names): it is left out per call, not per fixture, where the program allows; it is written to a file the consultant approves and the replayer then fails to depart from; and it is counted per behavior, so that a behavior left with no compared fixture shows. For a fixture listed in `fixtures/improved/<row id>.jsonl`, or in the list of the patch that holds what the crate's design does otherwise (`design.md` §4.7 of `ferrum-view`), it compares with the output recorded there, and reports those fixtures apart, per improvement.

## 6. Documentation during the stage

Only the mapping annotations and the doc comments needed to use the API. `src/README.md` is generated by `tools/src_readme.py` from the doc comments (M72): the implementer runs it after any change to a doc comment, and nobody edits the file by hand. The crate's README (`.claude/rules/writing.md` "Goals and claims") is written after the conformance verdict: it gives the parity status as the report states it, and a table of everything not ported, findable by cm6 name.

## 7. Hand-off

The crate goes to conformance when every in-scope item is implemented or `BLOCKED`, and these checks pass:
- the annotation scan: every in-scope item found, every public item annotated, every row of a `deviation-*` class of `raw/decisions.jsonl` cited by a `/// cm6 deviation:` line (Q143; the code step of each unit checks its own rows);
- every cm6 case ported under its test name;
- every behavior id named by a check that runs (§2 item 5), and every `// covers:` id exists;
- test files and the replayer unchanged since the commit that preceded their unit's code, except changes the consultant decided, listed;
- fixture replay at 0 mismatches;
- `tools/check_refs.py` clean;
- `cargo build`, `cargo test` and `cargo clippy` with zero warnings, and `cargo fmt --all -- --check` clean;
- every `#[ignore]`d test names its reason and passes when run (`tools/impl_check.py` `handoff` runs them, M52).

## 8. Do not

- implement items outside the approved specification;
- let the context that writes a unit's code write or change its tests, fixtures or expected values;
- approximate a blocked or dropped item under a cm6 name;
- work around a decision; report why it cannot be implemented;
- batch several items into one unreviewable change.
