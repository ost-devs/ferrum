# ferrum-state: conformance report

The conformance of `crates/ferrum-state` to `@codemirror/state` (`docs/workflow/conformance.md`), at f918b73 (crate code of 48e7422; the tests of f918b73). **Verdict: CONFORMANT**, accepted by the consultant on 2026-12-09 (`docs/decisions/ferrum-state.md`, "Step 5 (i), second call: Q194, and the verdict accepted"): of the 220 sampled items, 166 are `CONFORMANT` and 54 `DECIDED DEVIATION`, each of them tied to a row of `raw/decisions.jsonl`; none is `NONCONFORMANT` or `UNVERIFIED`. No improvement is made yet: the improvement delta follows (`plan.md` "Improvement delta"), and restates this verdict with the improvements listed.

Every output named here is in `conformance/` with its command and commit in `conformance/README.md`.

## Gates

| Gate | Result | Counts | Evidence |
|---|---|---|---|
| G1 Public surface | pass | 261 CORE items, each with one counterpart; 3 not ported, with no stand-in; 219 qualifier lines (114 `ferrum-only`, 77 `cm6 deviation`, the rest `placement`, `name`, `cm6 impl`), each citing an id that exists; 47 public types `Send + Sync` or named in `design.md` §6 | `i/gates/g1.txt`, `i/gates/tree.txt` |
| G2 Behaviors | pass | 968 behaviors, each named by a check that runs: a fixture compared whole for 734, in part for 152, a ported cm6 case for 323, a `// covers:` line for 57. Coverage with the ignored tests: lines 4434/4476, branches 1356/1398, functions 666/668; every line no check reaches sorted in `implementation.md` or read by a verifier. Mutation: the plan's functions (1,328 and 120 mutants), the round's code (1,914), (g′) (973 and 287); every mutant no check killed has a verdict line. The exhaustive control run: 547,423 paths altered in 4,344 fixtures, none still passing | `i/gates/handoff.txt`, `g3prime/gates/coverage.txt`, `mutation.txt`, `f/mutation.txt`, `gprime/mutation.txt`, `g2prime/mutation.txt`, `g2prime/summary.txt` |
| G3 Ported cm6 tests | pass | 172 of 172 cm6 cases with exactly one test under their name; 169 test lines with literals compared, 0 labels differing; 3 `#[ignore]`d tests, each with a reason, passing in a release build | `i/gates/tests.txt`, `i/gates/tree.txt`, `i/gates/handoff.txt` |
| G4 Golden fixtures | pass | 5,120 of 5,120 fixtures replayed, 0 mismatch, 0 pending; the patched rows replayed against the patched cm6 | `i/gates/handoff.txt`, `f/against-2.txt` |
| G5 Differential oracle | pass | 25,830 new cases on fresh salts 63 to 124 and 48 language cases, replayed on the final code: 0 mismatch, 0 pending, no left-out kind outside the approved file; sensitivity: each of the five deliberate deviations reported | `i/g5-replay.txt`, `g5/fresh-run.txt`, `f/g5/`, `g5/sensitivity.txt` |
| G6 Deviations | pass | every `cm6 deviation:` line names a row of `raw/decisions.jsonl` or D17; every one of the 24 rows of a deviation class cited by a line; no line names an improvement | `i/gates/g6.txt` |
| G7 Hazards | pass | every hazard of a behavior with a verdict line (step 3, each unit's hazards runs); every panic site stated, discharged or listed (`panics`, `panics --reach`) | `i/gates/panics.txt`, `i/gates/panics-reach.txt`, `hazards-<chunk>.md`, `g/race/` |
| G8 Cost | pass | 237 items with a local or logarithmic behavior timed at n, 10n and 100n on both sides (726 lines each); 2 of 242 entries grow faster than cm6's: `change_desc.to_json` (cm6's call is flat because the engine defers the work to the caller's next step, Q144; the pair with that step, `change_desc.to_json.stringify`, is +0.15) and `long.replace` (lines of a million characters, `state.imp.010`, evaluated at `ferrum-view`'s G8) | `f/g8.txt`, `f/g8-growth.txt` |
| G9 Rules | pass | dependencies and licenses (MIT and Apache-2.0 only, no UI, shaping or GPU crate); zero warnings; every `unwrap`, `expect` and `panic!` read by a verifier (`lists.md`) | `g9.txt`, `f/g9.txt`, `i/gates/panics.txt` |
| G10 Cross-crate | pass | 1,017 capabilities offered, 1,017 pass; 0 needed from another crate | `g10.txt` |

## Items not ported

Three items of 264, each without a runtime counterpart in cm6 or in Rust (`raw/inventory.jsonl`, disposition `DROP`): `Facet.tag` (`state.cm6.043`) and `FacetReader.tag` (`state.cm6.045`), phantom members that exist only for TypeScript's type inference; `fromCodePoint` (`state.cm6.214`), which builds a UTF-16 string for a code point, which Rust's `char` gives.

## NONCONFORMANT and UNVERIFIED rows

None derived (`i/gates/items.txt`). The 52 recorded item lines that differ from the derived verdict are of kinds the consultant settled at the first call of step 5 (i): lines written before their rows or `cm6 deviation:` lines existed, and findings a round later closed.

## Improvement register

23 rows in `raw/improvements.jsonl`: none adopted, so no fixture or test differs from cm6 for an improvement.
- *Scheduled for the improvement delta:* `state.imp.001` (grapheme clusters by UAX #29), `state.imp.013` (`compare` and a split moved by an edit).
- *Candidates evaluated in the improvement delta:* `state.imp.002` to `.008`, `.012`, `.015` to `.021`.
- *Candidates evaluated later:* `state.imp.009` (calls that take an outside position fail without a panic: `ferrum-view`'s specification), `.010` (very long lines: `ferrum-view`'s G8), `.011` (short forms of calls with defaults: `ferrum-commands`'s specification).
- *Declined:* `state.imp.014` (a mapped chunk's `maxPoint`: not evaluated again unless G8 shows its cost), `.022` and `.023` (no failure for a length above `isize::MAX` built on the way to a result: Q184, Q187, D17).

## Verification

- Step 4 re-checked 203 closing lines blind and overturned 9 (1 high); each kind that showed an overturn was then read whole (step 5 (b)).
- The round's re-check (h) drew 43 lines of (g) and (g′) and overturned 2, both claims that hid no gap.
- `i/R` read the ten test lines where a wrong claim could hide an unchecked behavior: 10 agree.

## What the verdict does not claim

From the consultant's record:
- the contracts left to `ferrum-view` (`docs/parity/ferrum-view/questions.md` Q3);
- mutation beyond the functions the plan named and those the round changed;
- a residual error rate of about 4 to 5% in the lines no reading drew, of kinds where each error found was a claim or a text, not a behavior;
- the hazard lines labelled `EXERCISED` under a decision (about 5%), not relabelled;
- two windows no test repeats, shown by the delayed probes of `conformance/g/race/`, run again by hand after a change to `StateCells::find` or `ensure_addr`.

## Cost

The ledger's unit is a run's last request (`docs/workflow/README.md` §6): 183 runs of the conformance stage, from 2026-11-24 to 2026-12-09, summing 25,791,849 (verifiers 8,446,880; the consultant 9,291,150 in 48 calls; test-writers 2,815,463; implementers 2,346,423; rechecker 2,089,543; spec-auditors 747,390). `python3 tools/ledger.py report ferrum-state` gives each step.
