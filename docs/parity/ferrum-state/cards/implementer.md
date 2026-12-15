# ferrum-state: implementer card

The sections of the runs of this role not yet merged, and what every run of the role in the current stage shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges the run, and a finished stage's sections leave it at the stage's end (M64, `docs/decisions/method.md`). The cards of the runs that merged, as each run read them: `git show a512703:docs/parity/ferrum-state/cards/implementer.md` (to the end of the conformance stage); for a later run, the file before the commit that removed its section (`git log -p -- docs/parity/ferrum-state/cards/implementer.md`).

## Improvement delta step 4a, run `delta/ID2`: one clause of `EditorState::facet`'s `# Panics` text, doc comments only

**Redoes:** step 4a implementer delta/ID, doc comments: the tab-size panic through a computed input; Q230's sentence

**Why.** The verifier run `delta/V` (plan step 4a of `docs/parity/ferrum-state/plan.md` "Improvement delta") judged the `# Panics` text of `EditorState::facet` that run `delta/ID` wrote (`crates/ferrum-state/src/state.rs`, the clause of a reconfiguration's intermediate state, at line 425 at de659b8). The clause says a dependency listed before `TAB_SIZE` on the path stops the computation unless it is "equal there, by the facet's or the field's comparison". A caller reads that as the comparison it passes (`FacetConfig::compare`, `src/facet.rs:335-339`; `StateFieldSpec::compare`, `:659-664`). The build compares otherwise: a facet dependency is equal when it holds the same value or its output type's `==` says so (`src/facet.rs:1454-1458`, `:277-279`), a field dependency when it holds the same value or the field type's `==` says so (`:1459-1462`); cm6 does the same with `===` and `==` (`mirrors/cm6/state/src/facet.ts:176-179`). Where a caller's `compare` disagrees with `==`, the text predicts the opposite outcome. The verifier's cases, run on the crate and on cm6 patched by `state.imp.012` with the same output (`.scratch/delta/step4a/V/ferrum.out`, `cm6-patched.out`; probe `.scratch/delta/step4a/V/probe/src/main.rs`):
```
R5 deps [Y, tab], Y compare never equal, 1 -> new input 1: read=Invalid tab size 0 | state=Cyclic dependency between fields and/or facets
R9 deps [G, tab], G compare never equal, re-init 5 -> 5: read=Invalid tab size 0 | state=Cyclic dependency between fields and/or facets
R10 deps [G, tab], G compare always equal, re-init 5 -> 6: read=ok | state=Invalid tab size 0
```
Every other part of the text, and the texts of the functions that link it (`update`, `char_categorizer`, `word_at`, `read_only`, `phrase`, `language_data_at`), held against those runs: they link `facet`'s text and change with it.

**Your base.** HEAD of `main`; the crate's code is c7a83af's, with de659b8's doc comments. The tests that fail at your base:

```
Run at 10e019c: python3 tools/impl_check.py ferrum-state row-gate
tests that fail at 10e019c, with the improvement rows each names: 0
```

**What to write.** The clause of `EditorState::facet`'s `# Panics` text states the comparison the build makes (the same value, or the type's `==`), so that a caller with a `compare` of its own reads the outcome R5, R9 and R10 show; nothing else of the text changes. `src/README.md` carries each item's first line only: regenerate it as run `delta/ID` did (`RUSTC_BOOTSTRAP=1 cargo rustdoc -p ferrum-state -- -Z unstable-options --output-format json`, `python3 tools/ferrum_pub.py target/doc/ferrum_state.json crates/ferrum-state > .scratch/pub.jsonl`, `python3 tools/src_readme.py ferrum-state .scratch/pub.jsonl --check`).

**Write:** `crates/ferrum-state/src/state.rs` (doc comments only). Commit your work: `git commit -m 'docs(ferrum-state): improvement delta step 4a ID2, the comparison of the intermediate state in facet's # Panics' -- crates/ferrum-state/src/state.rs`. Another process runs `cargo mutants` on copies of the crate: build with your own `CARGO_TARGET_DIR` under `.scratch/delta/step4a/ID2/` for anything beyond `cargo doc`.

**Your check before you report:** `git diff c7a83af -- crates/ferrum-state/src` shows doc comment lines only; `RUSTDOCFLAGS="-D warnings" cargo doc -p ferrum-state --no-deps`; `python3 tools/src_readme.py ferrum-state .scratch/pub.jsonl --check`.

**Report:** the clause as it was and as you wrote it.
