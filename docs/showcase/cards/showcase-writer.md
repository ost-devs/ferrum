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

## Step 5d, run S5d: memory as what dropping frees, clusters in one runner, cm6's best way on each thread

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 5d", its four items and its last bullet, in its order (memory and clusters first, each committed once it builds and its smoke passes; then the parallel items; then `method.md` apart), under its standing rules ("Cards", "Memory: what the state alone keeps alive"). The decisions behind them, by line (`sed -n`): `docs/decisions/method.md` 3873 to 3900 (Q9, Q10), 3922 to 3952 (Q13), 3953 to 3976 (Q11). What the plan leaves to this card:
- **Where you start.** The runners are committed under `docs/showcase/bench/ferrum-state/` (`runners.json`, 21 entries): memory in `docs/showcase/bench/ferrum-state/cm6/memory.mjs` and `docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs`; clusters in `docs/showcase/bench/ferrum-state/cm6/clusters.mjs`, `clusters_notes.py`, `clusters_compare.py` and `docs/showcase/bench/ferrum-state/rust/src/bin/clusters.rs`; parallel work in `docs/showcase/bench/ferrum-state/cm6/parallel.mjs`, `parallel-worker.mjs`, `common.mjs` (`Search`) and `docs/showcase/bench/ferrum-state/rust/src/bin/parallel.rs`. `tools/showcase.py` `run`'s docstring says what side `both` is. `method.md`'s sections "Memory", "Clusters on real notes" and "Parallel work" are the ones you rewrite (`grep -n '^## '`).
- **The orchestrator's pilot of step 5b is still running on this machine** and runs `parallel-cm6-worker`: edit none of `parallel.mjs`, `parallel-worker.mjs`, `common.mjs` or `parallel.rs` until a message from the orchestrator says it has ended; do the memory and cluster items first, as the plan orders. Your smoke times are no data while it runs; say so where you paste them.
- **A measure you cannot make fair** is a question in `docs/showcase/questions.md` (the next id is in its header).
- **Not yours:** the pilot `run` and its data, `tools/`, anything under `crates/`, `docs/parity/`, `docs/showcase/corpus/`, and `docs/showcase/plan.md`.

**Write:** `docs/showcase/bench/ferrum-state/` (its `runners.json` and `method.md`, the files under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`), and `docs/showcase/questions.md`. Build output under `.scratch/showcase/target`; probes' output and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `cargo build -q --release --locked --manifest-path docs/showcase/bench/ferrum-state/rust/Cargo.toml --target-dir .scratch/showcase/target`, and `node --check` on each `.mjs` file under `docs/showcase/bench/ferrum-state/cm6/`.
- Each changed or new runner run alone with its own `runners.json` command (`SHOWCASE_TREE` set to the repository, outputs under `.scratch/showcase/`): exit 0, no output missing, its output's fields named; memory: every figure above zero on every document; clusters: `compare.json`'s counts; parallel: `found_ok`, `typed_doc_ok`, and `replica_ok` for `changes`.
- `python3 tools/showcase.py selftest`, and `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit** each item as it passes, `git add --` its new files first, with explicit paths: `git commit -m 'showcase: step 5d, the runners (<item>)' -- <its paths under docs/showcase/bench/ferrum-state/, never method.md>`, adding `docs/showcase/questions.md` when you raised a question; then `git commit -m 'showcase: step 5d, method' -- docs/showcase/bench/ferrum-state/method.md docs/showcase/questions.md`.
