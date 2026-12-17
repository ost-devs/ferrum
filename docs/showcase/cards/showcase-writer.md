# showcase: showcase-writer card

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for and its honesty rules), and in `docs/showcase/plan.md` the section "Standing rules for every version" and the step your section names. Your step's text in the plan is the assignment; this card adds what the plan leaves to the orchestrator: your paths, your checks, your commit.

**The release you read.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nothing under `crates/` has changed since. cm6 is the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` held at 1.0.4. You write nothing under `crates/` or `docs/parity/`: the page reads the released crate as it is, and your write rules refuse those paths.

**Another run may work beside you in the same working tree** (the plan runs some steps side by side). Its paths and yours are disjoint. Commit only your own paths, by name: `git add -- <your paths>` first (a `git commit -- <paths>` takes no file git does not track yet: step 2b's first commit left its new documents out), then `git commit -m '<message>' -- <your paths>`; never `git add -A` or `git commit -a`, which would take the other run's files. Do not edit, move or delete a file outside your **Write:** paragraph.

**Drafts and scratch files** go under `.scratch/showcase/`, never the session's scratchpad the harness names: your write rules refuse any path outside your **Write:** paragraph and `.scratch/`, and a refused write loses what it held (step 2b's first run lost its draft that way).

**Facts.** A fact about cm6 (what a function does, how `@codemirror/view` builds a transaction) comes from `mirrors/cm6/` with its `file:line`, or from a `cm6-researcher`; a fact about Rust, a crate or a platform from a `rust-researcher`. Never from memory: six escapes of `ferrum-state` were facts written from memory.

**Questions.** A choice of fairness, scope or wording that the plan, the brief and this card do not settle is a question in the shape of `CLAUDE.md` "Raising a question" (no options, no recommendation), written where your section says; you go on with what it does not block.

**Report.** End with: your commits and their paths; the checks your section names, run last, with their output pasted; the questions you raised; and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in it you did not use).

## Step 5a, run S5a-c: pasting, many cursors, saving and restoring (continued)

**Continues:** 5a

**Redoes:** none

**From the stopped run.** Run S5a stopped at its report line with nothing written; its account is `.scratch/showcase/step5a-account.md`, whose facts you use as they stand and do not look up again:

From `.scratch/showcase/step5a-account.md`:
```
1. No pinned Unicode file gives General_Category, which the Latin rule needs: docs/showcase/corpus/sources.json pins GraphemeBreakProperty, GraphemeBreakTest, emoji-data, DerivedCoreProperties, Scripts. Python's unicodedata here is 15.1.0 (Python 3.13.5), not 17.0.0.
2. One-line block pasted with one cursor: cm6's doPaste (mirrors/cm6/view/src/input.ts:488) builds changeByRange (byLine, :491, :503 to :508), not replaceSelection (:510); block-han is one line. Raised as Q8 of docs/showcase/questions.md.
3. The many-cursors and saving states need allowMultipleSelections on both sides, else create keeps only the main range (mirrors/cm6/state/src/state.ts:251; crates/ferrum-state/src/state.rs:594); Ferrum: EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true) (crates/ferrum-state/src/facet.rs:436); fromJSON and from_json need it in their config (state.ts:222; state.rs:500).
4. The many-cursors keystroke is step 3's: applyDefaultInsert's condition at mirrors/cm6/view/src/domchange.ts:239 holds for the first keystroke over the selected words and each after it over empty cursors, :244 builds replaceSelection; each side's existing keystroke function serves as it is.

```

Its download `.scratch/showcase/s5a/dl/DerivedGeneralCategory.txt` is the UCD 17.0.0 file of that name from its extracted directory, sha256 `d62e5bab70ca74f099343f71224fa051cb1fdd61a1ab45c0488c44cfc0b6102e`: pin it in `docs/showcase/corpus/sources.json` beside the Unicode files already pinned there, fetched by `measure.py` as they are, and take the Latin rule's general category from it. The many-cursors and saving states, and `fromJSON`/`from_json`, carry `allowMultipleSelections` (`EditorState.allowMultipleSelections.of(true)`; `EditorState::ALLOW_MULTIPLE_SELECTIONS.of(true)`). Order: the word, then many cursors, then saving and restoring, each committed as it passes; the pasting runners last, building the transaction Q8 of `docs/showcase/questions.md` decides if it is decided when you reach them (`docs/decisions/method.md`, the entry naming Q8); if not, leave pasting out and say so. Read of `measure.py`, the runners and `method.md` only what the item at hand changes.

**Assignment.** `docs/showcase/plan.md` "Step 5a. The runners: pasting, many cursors, saving and restoring.", as it says, under its standing rules (the "Cards" rule of "Who and how" above all: runners committed as soon as they build and a smoke of each passes on one document, then `method.md` apart). The decision behind the word: `docs/decisions/method.md` lines 3686 to 3719 (`sed -n '3686,3719p'`); behind the texts and memory, lines 3496 to 3533 and 3558 to 3583. What the plan leaves to this card:
- **Where you start.** Step 3's runners are committed under `docs/showcase/bench/ferrum-state/` (`runners.json`, `docs/showcase/bench/ferrum-state/rust/`, `docs/showcase/bench/ferrum-state/cm6/`, and `docs/showcase/bench/ferrum-state/method.md`): read `method.md`'s headings and the sections your measures extend, and the typing runner on each side, whose timing, repetition to 1,000 keystrokes and `first`/`steady` records the many-cursors runner reuses. No document entry of `docs/showcase/corpus/documents.json` has a `word` yet.
- **The word in `documents.json`.** `measure.py` writes, in each document's entry, `word` with its text, its rule, its count of occurrences, and each occurrence's position in code points from the document's start, so that each side converts positions to its own unit the way the typing runner does. `python3 docs/showcase/corpus/measure.py --offline` run twice writes the same files; nothing but `documents.json` and what `measure.py` itself changes may differ from bb96625's output (`git diff --stat docs/showcase/corpus` names them).
- **What each output records.** Every output of the many-cursors and pasting runners records the count of cursors, `typed_doc_ok`, and `first` and `steady` as the typing runner records them; the saving and restoring output records each way's time and that the restored state's document and selection equal the saved one's.
- **`method.md`** grows measure by measure in the form the file already uses, each claim with the probe or citation that shows it, each new probe's output pasted from `.scratch/showcase/`. A measure you cannot make fair is a question in `docs/showcase/questions.md` (the next id is Q8, as its header says).
- **Another context may edit `docs/showcase/questions.md` while you run** (a consultant's call deciding Q7): edit it with the Edit tool only, and commit it right after your edit.
- **Not yours:** the pilot `run` and its data (the orchestrator's, into `.scratch/showcase/pilot-5a`), anything under `crates/` or `docs/parity/`.

**Write:** `docs/showcase/bench/ferrum-state/` (its `runners.json` and `method.md`, the files under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`), `docs/showcase/corpus/measure.py`, `docs/showcase/corpus/sources.json`, `docs/showcase/corpus/documents.json`, `docs/showcase/corpus/distribution.json` (rewritten by the same run, unchanged), and `docs/showcase/questions.md`. Build output under `.scratch/showcase/target`; probes' output and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `cargo build -q --release --locked --manifest-path docs/showcase/bench/ferrum-state/rust/Cargo.toml --target-dir .scratch/showcase/target`, and `node --check` on each `.mjs` file under `docs/showcase/bench/ferrum-state/cm6/`.
- `python3 docs/showcase/corpus/measure.py --offline` twice, then `git status --porcelain docs/showcase/corpus` after the commit: empty.
- Each new runner run on one document, its output's fields named, and on every document each side's count of cursors against `documents.json` `word`'s count of occurrences.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** in two, `git add --` each set first: the runners and the word, `git commit -m 'showcase: step 5a, the runners and the word' -- docs/showcase/bench/ferrum-state docs/showcase/corpus docs/showcase/questions.md`; then `git commit -m 'showcase: step 5a, method' -- docs/showcase/bench/ferrum-state/method.md docs/showcase/questions.md`.
