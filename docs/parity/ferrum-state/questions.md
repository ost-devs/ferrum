# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q177.

## Q176. Three findings about the proof stay open, and no step of the plan closes them
- **Found.** At e39d410, `python3 tools/conf_check.py ferrum-state items` fails on two checks. One is the 43 finding lines whose code line moved since `at`, which (g) replaces (M44). The other is "no finding about the proof (an id `replayer:...`) is open: 3 are; each blocks the verdict": `raw/conformance-state.jsonl:409` (`replayer:thread_local`), `raw/conformance-text.jsonl:162` (`replayer:core:stop-unmet`: `run_one` checks a row's unmet condition only inside `Outcome::Output`, `crates/ferrum-state/tests/replay/driver.rs:456-462`, so a listed fixture ending in `Outcome::Stop` passes; latent) and `:163` (`replayer:core:host-encode`: `lang/json.rs:170` passes `Value::Host`'s encoding around `encode`'s own `go()`, so a `-0` inside it would compare equal to a recorded 0; latent).
- **Open because.** `docs/decisions/ferrum-state.md` "Q147", part (2), says such a finding is tied to no item and that the verdict's commit fails while one is open. I find no step of `plan.md` "Conformance" that changes the replayer to close them or that re-judges them (searched the plan and the decisions for the three ids, `Outcome::Stop`, `unmet`, `json.rs:170`). The consultant's record "I3d's merge, Q175 and two escapes" expects `items` at I3e's commit to fail on exactly the moved finding lines; it fails on these three as well. `conformance-state.jsonl:409`'s evidence reads its two parts as sound in the part shown ("no nested call can make it report another call's message. Sound."); I did not read the whole line's conclusion for `ARGS`.
- **Bears on it.** The replayer is under `crates/ferrum-state/tests/replay/`, written by the `test-writer` role; a change there re-runs the replay (about 39 s in the `test` profile) and the 5,015 fixtures. Two of the three are marked latent (no fixture today meets the case). Q147's rule makes the verdict of (i) impossible while they are open, whatever (g) and (h) find.
- **Blocks.** Step 5 (i), the verdict; nothing of (f) to (h) by itself, unless (f)'s gates read `items`.
- **Raised by.** Orchestrator, 2026-12-04.
