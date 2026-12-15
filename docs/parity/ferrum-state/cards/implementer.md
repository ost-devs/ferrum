# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 4a, run `delta/ID`: two `# Panics` gaps and one crate-doc sentence, doc comments only

**Redoes:** none.

**Why.** Step 4 of `docs/parity/ferrum-state/plan.md` "Improvement delta" verifies the crate at code c7a83af before its restated conformance verdict. A `# Panics` text is the contract a caller of the crate reads: a panic it does not state is one a caller cannot avoid (`docs/parity/ferrum-state/design.md` §5: a panic of a called function belongs to the call, stated or linked). The round found the tab-size panic stated too narrowly, and the consultant decided a sentence on values left by a caught panic (Q230). Nothing changes in `crates/ferrum-state/src/` but doc comments: after you, the orchestrator checks that `git diff c7a83af -- crates/ferrum-state/src` holds doc comment lines only, and a verifier judges your texts against the probes.

**Your base.** HEAD of `main`; the crate's code is c7a83af's. The tests that fail at your base:

```
Run at c1834d0: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at c1834d0, with the improvement rows each names: 0
```

**What to write.**
1. *`Invalid tab size 0` reached through a computed input* (`state.imp.012`). On a state under construction in a reconfiguration or an update, the crate computes `EditorState::TAB_SIZE`'s slot when another facet's computed input lists `TAB_SIZE` among its dependencies (`crates/ferrum-state/src/facet.rs:1435-1438`, `:1459-1465`), so reading any such facet panics with `Invalid tab size 0` when the tab size computes to 0, though no function of the caller reads the tab size. `EditorState::facet`'s text (`crates/ferrum-state/src/state.rs:414`) states the panic only when the facet is `TAB_SIZE`. The public functions that `conf_check panics --reach` pairs with the site `src/facet.rs:135`, from its run at c7a83af (`python3 tools/conf_check.py ferrum-state panics --reach`, the pairs of `.scratch/conformance/ferrum-state/panics/reach-c7a83af.jsonl`; the crate is the same at your base), each with its mark (`stated`: its `# Panics` text names the message; `discharged`: the call cannot reach it with the caller's inputs; `open`: listed by the tool as reaching it with no text):
   ```
   src/facet.rs:403 Facet::define open
   src/facet.rs:436 Facet::of discharged
   src/facet.rs:450 Facet::compute discharged
   src/facet.rs:468 Facet::compute_n discharged
   src/facet.rs:487 Facet::from discharged
   src/facet.rs:705 StateField::define discharged
   src/facet.rs:731 StateField::init discharged
   src/state.rs:207 EditorState::field discharged
   src/state.rs:227 EditorState::try_field open
   src/state.rs:280 EditorState::update stated
   src/state.rs:297 EditorState::replace_selection discharged
   src/state.rs:338 EditorState::change_by_range discharged
   src/state.rs:374 EditorState::changes open
   src/state.rs:384 EditorState::to_text open
   src/state.rs:397 EditorState::slice_doc discharged
   src/state.rs:419 EditorState::facet stated
   src/state.rs:434 EditorState::to_json open
   src/state.rs:481 EditorState::from_json stated
   src/state.rs:540 EditorState::create stated
   src/state.rs:604 EditorState::tab_size stated
   src/state.rs:617 EditorState::line_break open
   src/state.rs:637 EditorState::read_only stated
   src/state.rs:656 EditorState::phrase stated
   src/state.rs:691 EditorState::language_data_at stated
   src/state.rs:730 EditorState::char_categorizer stated
   src/state.rs:747 EditorState::word_at stated
   src/transaction.rs:449 Transaction::state stated
   src/transaction.rs:478 Transaction::reconfigured stated
   ```
   Read each `stated` function's text against the code: where it does not state the case of a computed input that depends on `TAB_SIZE`, write the condition, or link `EditorState::facet`'s text in a `where … panics` clause as `docs/parity/ferrum-state/design.md` §5 says. The verifier found the gap in the texts of `EditorState::facet`, `EditorState::update`, `EditorState::char_categorizer`, `EditorState::word_at` and, through their link to `facet`, `EditorState::read_only`, `EditorState::phrase` and `EditorState::language_data_at`; you read every `stated` one. Where `Transaction::state`'s text lists this panic after `new_doc`'s wrong-length panic and D1's boundary check, write the order the code has: in a reconfiguring transaction the tab size of 0 fires while the intermediate state is built, before those two. The `open` and `discharged` marks are the tool's, not yours to change.
2. *One sentence in the crate doc of `crates/ferrum-state/src/lib.rs`* (Q230, `docs/parity/ferrum-state/design.md` §5): a value that a call was mutating when it panicked is not to be used again after the panic is caught.
3. *The crate's `src/README.md`*, regenerated from the doc comments: `RUSTC_BOOTSTRAP=1 cargo rustdoc -p ferrum-state -- -Z unstable-options --output-format json`, then `python3 tools/ferrum_pub.py target/doc/ferrum_state.json crates/ferrum-state > .scratch/pub.jsonl`, then `python3 tools/src_readme.py ferrum-state .scratch/pub.jsonl`.

**Write:** `crates/ferrum-state/src/state.rs`, `crates/ferrum-state/src/transaction.rs`, `crates/ferrum-state/src/facet.rs`, `crates/ferrum-state/src/lib.rs` (doc comments only), `crates/ferrum-state/src/README.md`. Commit your work: `git commit -m 'docs(ferrum-state): improvement delta step 4a ID, the tab-size panic through a computed input; a value left by a caught panic' -- <the files you changed>`.

**Your check before you report:** `git diff c7a83af -- crates/ferrum-state/src` shows doc comment lines and `src/README.md` only; `python3 tools/impl_check.py ferrum-state tree`; `python3 tools/src_readme.py ferrum-state .scratch/pub.jsonl --check` after regenerating `.scratch/pub.jsonl`.

**Report:** each function whose text you changed, with what it now says of the case; each `stated` function you read and left as it was, with why; the sentence of `lib.rs`.
