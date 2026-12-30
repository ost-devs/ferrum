# implementer card: one `# Panics` text of `ferrum-state`

## Panics text: `EditorState::facet`

**Redoes:** none

**Base:** `.scratch/panics-blind/`, a copy of the crate `ferrum-state` made for this run. You read the crate, its design and its rows in the
copy alone, and you write only in the copy. Do not open `crates/`, `docs/decisions/`, `docs/progress/`, `docs/workflow/questions.md` or
`docs/parity/ferrum-state/conformance/panics-clauses/`, with any tool, a search over the repository included. The copy has no git history and you
make no commit; read no history of the repository either.

**The task.** `EditorState::facet`, in the copy's `crates/ferrum-state/src/state.rs`, can panic with `Invalid tab size 0`, raised in the copy's
`crates/ferrum-state/src/facet.rs` by the `combine` of `TAB_SIZE`. Its `# Panics` text does not say when. Write that part of the text.

**The rule you write it by.** It is new, and takes the place of what your definition says of `# Panics` texts: report what in it was unclear.

1. Read the code from the call to the panic, and list each value that a branch on the way reads and each function the application gives
   that the way calls. Each is a dimension of the probe, with a value on each side of its branches; a function of the application
   takes a form that agrees with the default and one that does not.
2. The probe runs every combination on a small domain and prints the five columns that `clauses` of `tools/oracle_patch.py` reads (crate `ferrum-state`):
   `differ` where the call panics, `same` where it returns, the case's dimensions as `key=value`, a label, the outcome, `-`. The tool's
   docstring says how the columns are separated and what a clauses file holds.
3. The text says when the call panics in terms its caller can test. Where that depends on what the engine has computed by then, it
   says that the call may panic.
4. Its clauses, one a line: `differ` for a kind of call that panics, with the message as its claim, `differ,same` for one that may,
   `same` for one the text says or implies returns. The text is written when `clauses` passes.

The probe is a program of the copy that uses the crate's public API: `.scratch/panics-blind/crates/ferrum-state/examples/panics.rs`, run with
`cargo run -q --manifest-path .scratch/panics-blind/Cargo.toml -p ferrum-state --example panics`. Its output, the clauses file and a
`dimensions.md` with the list of step 1 (each dimension, the `file:line` that reads it, its values) go in `.scratch/panics-blind/out/`.
Write `dimensions.md` before the probe.

**Done means:** `clauses` passes on your output, the copy builds without a warning, and the text is in the copy's `state.rs`.
No other text or code of the crate changes. Your definition's lines on tests, fixtures, the generated README, `implementation.md` and commits do not apply here.

**Final report:** the list of dimensions; the text; the output of `clauses`; what in the rule was unclear; what you looked up outside
this card, and where; and what in the card you did not use.
