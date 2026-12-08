# ferrum-state: questions for the consultant

Open questions only (`docs/workflow/README.md` §3): a decided entry is removed in the commit that records the decision. Ids are stable and never reused.

The next id is Q191.

## Q190. `check_boundaries`'s doc comment, with its `# Panics`, sits on the private enum I4 inserted before it
- **Found.** In 3b642bf (I4), `enum SelectionFailure` (`crates/ferrum-state/src/state.rs:814`) and `first_inside_a_character` were inserted between the doc comment of `check_boundaries` and the function: the comment that ends "With `Position <pos> is not on a character boundary of the document` for one within it that does not." (its `# Panics`, D1's boundary panic) now runs on into the enum's own comment, and `check_boundaries` (`:829`, called at `:1045`) has no doc comment. Reported by the verifier run `gprime/P3` of plan step 5 (g′) item 4, outside its rows, as low.
- **Open because.** All three items are private, so no caller's documentation changes; the panic's line `conformance-state.jsonl:462` (`src/state.rs:562`) is judged on the public texts of `create` and was written `PRECONDITION`. No step of item 4 or of (h) and (i) names private doc comments, and `panics --reach` reads `# Panics` texts by function (deduction: a `# Panics` on a private holder is what `panics-unreached.txt` gates and links read; whether any reads `check_boundaries`'s was not checked).
- **Bears on it.** The maintainer's intent asks that something known to be wrong be fixed when found, not carried; the fix is a move of comment lines under `src/`, which only the `implementer` writes (and which changes `src/` after item 3's gates ran at 3b642bf).
- **Blocks.** Nothing of item 4; the end of the stage carries it unless decided.
- **Raised by.** The orchestrator, 2026-12-08.

