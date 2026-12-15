# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 4 item 4 (b), run `delta/IQ233`: `EditorState::facet`'s `cm6 deviation:` line for `state.imp.012`, from a committed run

**Redoes:** step 3 batch B IB, the code of batch B

**Why.** The `cm6 deviation:` line under `cm6: EditorState.facet` (`crates/ferrum-state/src/state.rs:437` at 815d455, row `state.imp.012`) names a read of `TAB_SIZE` only. The `# Panics` text above it (run `delta/ID`, de659b8; its comparison clause, run `delta/ID2`) says `Invalid tab size 0` also comes, on a state a transaction builds, through a facet whose computed input lists `TAB_SIZE`, or a facet with such an input at any depth, when the build computes that input's dependencies. Run `delta/ID` showed one such case with a script it did not keep: on a facet with deps `[tabSize]` and a document change giving a tab size of 0, cm6 patched by `state.imp.012` throws `RangeError "Invalid tab size 0"` at the read and plain cm6 gives `{"ok":[1]}`; on deps `[doc, tabSize]` both give `{"ok":[1]}` at the read, and patched cm6's `tr.state` throws. Ferrum equals patched cm6 on both. The consultant decided that the line is written again from a committed run (`docs/decisions/ferrum-state.md` "The restated verdict accepted, with Q233 and the label `IMPROVED`", item 3; `docs/parity/ferrum-state/plan.md` "Improvement delta" step 4 item 4 (b)).

**Your base.** HEAD of `main`; the crate's code is c7a83af's, with the doc comments of de659b8 and 62bdabc. The tests that fail at your base:

```
Run at 815d455: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 815d455, with the improvement rows each names: 0
```

**What to write.**
1. A script `docs/parity/ferrum-state/conformance/delta/imp012/tabdep.ts`, run with `python3 tools/oracle_patch.py ferrum-state run state.imp.012 <script>` (output `docs/parity/ferrum-state/conformance/delta/imp012/tabdep-patched.out`) and with `--plain` (`tabdep-plain.out`). Its cases have a first input of `TAB_SIZE` of 0 reached during the build. Each reads `TAB_SIZE`, and a facet whose computed input lists `TAB_SIZE`, both directly and through a facet with such an input. Each read is made from a field's `update` or a facet's computed input. Each case runs on a state `create` builds and on one a transaction builds; the transaction cases cover changing the document or not, and reconfiguring or not. Include the two cases in **Why**. Each case prints its name and the outcome of the read and of the state (`ok` with the value, or the error's class and message).
2. The `cm6 deviation:` line written again from those outputs, under `.claude/agents/implementer.md`'s rule for a `cm6 deviation:` line of an improvement. For each kind of read that differs, give one input where the two outputs differ. For each limit, give one input at it where they agree. The line's clause "on a built state its output is never 0" is kept only if every built-state case in the outputs agrees. Nothing else of the doc comments changes.
3. `crates/ferrum-state/src/README.md` regenerated as run `delta/ID` did (`RUSTC_BOOTSTRAP=1 cargo rustdoc -p ferrum-state -- -Z unstable-options --output-format json`, `python3 tools/ferrum_pub.py target/doc/ferrum_state.json crates/ferrum-state > .scratch/delta/IQ233/pub.jsonl`, `python3 tools/src_readme.py ferrum-state .scratch/delta/IQ233/pub.jsonl --check`); it carries each item's first line only, so it should not change.

**Write:** `crates/ferrum-state/src/state.rs` (doc comments only), `docs/parity/ferrum-state/conformance/delta/imp012/tabdep.ts`, `tabdep-patched.out`, `tabdep-plain.out`. Commit your work: `git commit -m 'docs(ferrum-state): improvement delta step 4 IQ233, facet'"'"'s deviation line for state.imp.012 from tabdep.ts' -- crates/ferrum-state/src/state.rs docs/parity/ferrum-state/conformance/delta/imp012/`. Build with your own `CARGO_TARGET_DIR` under `.scratch/delta/IQ233/` for anything beyond `cargo doc`.

**Your check before you report:** `git diff c7a83af -- crates/ferrum-state/src` shows doc comment lines only; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps`; `python3 tools/conf_check.py ferrum-state g6`; `python3 tools/src_readme.py ferrum-state .scratch/delta/IQ233/pub.jsonl --check`.

**Report:** the line as it was and as you wrote it, and for each clause the case names of `tabdep.ts` it rests on, with the two outputs.

<!-- refs:planned docs/parity/ferrum-state/conformance/delta/imp012/tabdep.ts docs/parity/ferrum-state/conformance/delta/imp012/tabdep-patched.out -->
