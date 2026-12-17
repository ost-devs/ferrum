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

## Step 5c, run S5c: correctness, and memory's five constructions

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 5c. The runners: correctness, and memory's five constructions.", its items (i) to (iii), under its standing rules ("Cards" and "Memory: what the state alone keeps alive" above all). The decisions behind them: `docs/decisions/method.md` lines 3558 to 3583 (what a memory figure counts) and 3797 to 3827 (the five constructions and the memory band); `sed -n`, not a search. What the plan leaves to this card:
- **Where you start.** Every runner so far is committed under `docs/showcase/bench/ferrum-state/` (`runners.json`, 19 entries). The memory runners are `docs/showcase/bench/ferrum-state/rust/src/bin/memory.rs` and `docs/showcase/bench/ferrum-state/cm6/memory.mjs`, with the probes under `docs/showcase/bench/ferrum-state/cm6/probes/`; `method.md`'s "Memory" section starts at its line 300, and the probe item (iii) replaces is its subsection "Probe: the third construction beside the second" (line 420). Item (iii) first: it changes runners that already exist.
- **Item (i).** The fixtures are the JSONL files under `docs/parity/ferrum-state/fixtures/`; the changed ones are those `docs/parity/ferrum-state/fixtures/improved/state.imp.001.jsonl` holds. The script and the data file it writes go under `docs/showcase/bench/ferrum-state/`, side by side, and the script writes the same file twice.
- **Item (ii).** Both sides through their public functions only (`findClusterBreak` of `@codemirror/state`; `find_cluster_break` of `ferrum-state` at the tag), each a runner entry in `runners.json`, on every corpus note of `docs/showcase/corpus/` (`sources.json` and `documents.json` say where the notes are); the count by script is the corpus's script (`Scripts.txt`, pinned there).
- **What each output records.** Memory: each figure as the median of the five, `<figure>_constructions` beside it. Item (ii): the count of positions per script, and the notes and positions read, so the count can be checked.
- **A measure you cannot make fair** is a question in `docs/showcase/questions.md` (the next id is in its header).
- **Not yours:** the pilot `run` and its data (the orchestrator's), anything under `crates/`, `docs/parity/`, `docs/showcase/corpus/`, and `docs/showcase/plan.md`.

**Write:** `docs/showcase/bench/ferrum-state/` (its `runners.json` and `method.md`, the files under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`, and item (i)'s script and data file), and `docs/showcase/questions.md`. Build output under `.scratch/showcase/target`; probes' output and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `cargo build -q --release --locked --manifest-path docs/showcase/bench/ferrum-state/rust/Cargo.toml --target-dir .scratch/showcase/target`, and `node --check` on each `.mjs` file under `docs/showcase/bench/ferrum-state/cm6/`.
- Each changed or new runner run alone with its own `runners.json` command (`SHOWCASE_TREE` set to the repository, outputs under `.scratch/showcase/`): exit 0, no output missing, its output's fields named; item (i)'s script run twice, its file unchanged (`git status --porcelain` on it after the commit: empty).
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** in two, `git add --` each set first: `git commit -m 'showcase: step 5c, the runners' -- docs/showcase/bench/ferrum-state/runners.json docs/showcase/bench/ferrum-state/rust docs/showcase/bench/ferrum-state/cm6 <item (i)'s script and data file> docs/showcase/questions.md`; then `git commit -m 'showcase: step 5c, method' -- docs/showcase/bench/ferrum-state/method.md docs/showcase/questions.md`.
