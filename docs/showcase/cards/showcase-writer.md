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

## Step 5b, run S5b: cold start, parallel work

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 5b. The runners: cold start, parallel work.", as it says, under its standing rules (the "Cards" rule above all: runners committed as soon as they build and a smoke of each passes, then `method.md` apart). The decision behind both measures: `docs/decisions/method.md` lines 3353 to 3381 (`sed -n '3353,3381p'`); behind D6 (a state shared across threads), `.claude/rules/decisions.md`. What the plan leaves to this card:
- **Where you start.** The runners of steps 3 and 5a are committed under `docs/showcase/bench/ferrum-state/` (`runners.json`, 14 entries; `docs/showcase/bench/ferrum-state/rust/` with `src/lib.rs` and `src/bin/scenario.rs`; `docs/showcase/bench/ferrum-state/cm6/` with `common.mjs` and `scenario.mjs`). Reuse each side's document loading, `keystroke` and timing as they stand; `method.md`'s sections "Each side's unit", "Typing", "Many cursors", "Clocks" and "Statistics" (`grep -n '^## '` gives their lines) say what they do; read only those you extend.
- **The word.** Every corpus document's word is `docs/showcase/corpus/documents.json` `word` (`text`, `rule`, `code_points`, `count`, occurrences in code points). For G8's largest document, which is built by rule and is no corpus note (`crates/ferrum-state/benches/g8.rs`, `fn lines` and `fn doc`, the same rules as `g8.ts` of the harness), the word is `word(uni, text, script)` of `docs/showcase/corpus/measure.py` (its line 431), called from Python, never written again in another language; the runner's output records its text and count.
- **The pace of typing** in the parallel-work scenario is one `method.md` derives and justifies, with its source; a pace you cannot justify is a question in `docs/showcase/questions.md` (the next id is Q9, as its header says).
- **What each output records.** Cold start: each start's wall time, the time inside the process, and the empty process's of each runtime, with the count of starts. Parallel work: each keystroke's latency from its arrival to its new state, with `first` and `steady` as typing records them, the count of occurrences the search found against the word's count, `typed_doc_ok`, and on cm6's worker side the copy's cost on the main thread apart.
- **Not yours:** the pilot `run` and its data (the orchestrator's, into `.scratch/showcase/pilot-5b`), anything under `crates/`, `docs/parity/`, `docs/showcase/corpus/`, and `docs/showcase/plan.md`.

**Write:** `docs/showcase/bench/ferrum-state/` (its `runners.json` and `method.md`, the files under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`), and `docs/showcase/questions.md`. Build output under `.scratch/showcase/target`; probes' output and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `cargo build -q --release --locked --manifest-path docs/showcase/bench/ferrum-state/rust/Cargo.toml --target-dir .scratch/showcase/target`, and `node --check` on each `.mjs` file under `docs/showcase/bench/ferrum-state/cm6/`.
- Each new runner run alone with its own `runners.json` command (`SHOWCASE_TREE` set to the repository, outputs under `.scratch/showcase/`): exit 0, no output missing, its output's fields named; on every document of parallel work, each side's count of occurrences found against the word's count.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** in two, `git add --` each set first: `git commit -m 'showcase: step 5b, the runners' -- docs/showcase/bench/ferrum-state/runners.json docs/showcase/bench/ferrum-state/rust docs/showcase/bench/ferrum-state/cm6 docs/showcase/questions.md`; then `git commit -m 'showcase: step 5b, method' -- docs/showcase/bench/ferrum-state/method.md docs/showcase/questions.md`.
