# showcase: showcase-writer card

<!-- refs:planned docs/showcase/bench/ferrum-state/method.md docs/showcase/data/ferrum-state/pilot -->

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for and its honesty rules), and in `docs/showcase/plan.md` the section "Standing rules for every version" and the step your section names. Your step's text in the plan is the assignment; this card adds what the plan leaves to the orchestrator: your paths, your checks, your commit.

**The release you read.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nothing under `crates/` has changed since. cm6 is the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` held at 1.0.4. You write nothing under `crates/` or `docs/parity/`: the page reads the released crate as it is, and your write rules refuse those paths.

**Another run may work beside you in the same working tree** (the plan runs some steps side by side). Its paths and yours are disjoint. Commit only your own paths, by name: `git add -- <your paths>` first (a `git commit -- <paths>` takes no file git does not track yet: step 2b's first commit left its new documents out), then `git commit -m '<message>' -- <your paths>`; never `git add -A` or `git commit -a`, which would take the other run's files. Do not edit, move or delete a file outside your **Write:** paragraph.

**Drafts and scratch files** go under `.scratch/showcase/`, never the session's scratchpad the harness names: your write rules refuse any path outside your **Write:** paragraph and `.scratch/`, and a refused write loses what it held (step 2b's first run lost its draft that way).

**Facts.** A fact about cm6 (what a function does, how `@codemirror/view` builds a transaction) comes from `mirrors/cm6/` with its `file:line`, or from a `cm6-researcher`; a fact about Rust, a crate or a platform from a `rust-researcher`. Never from memory: six escapes of `ferrum-state` were facts written from memory.

**Questions.** A choice of fairness, scope or wording that the plan, the brief and this card do not settle is a question in the shape of `CLAUDE.md` "Raising a question" (no options, no recommendation), written where your section says; you go on with what it does not block.

**Report.** End with: your commits and their paths; the checks your section names, run last, with their output pasted; the questions you raised; and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in it you did not use).

## Step 3, run S3-d: the memory count and method.md

**Redoes:** none

**Continues:** 3-c

**Stop-loss:** M100

Step 3's two runs stopped at their report lines; the consultant decided the stop-loss (M100) and what a memory figure counts (Q6), both in `docs/decisions/method.md`, and rewrote the plan's step 3 as "What remains of step 3". Your assignment is its item 2, as it says. The runners as the stopped runs left them are committed (4629584): `docs/showcase/bench/ferrum-state/` holds `runners.json`, `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`; no `method.md`. The second run's account, which holds the probe outputs `method.md` needs:

From `.scratch/showcase/step3c-account.md`:
```
Still to do, in order: fix the citation in rust/src/lib.rs; write method.md measure by measure (probe outputs, the Han-typing note, the clock note: Instant::now vs process.hrtime.bigint, clock_overhead_ns recorded); the runners' commit (git add -- the paths first); the pilot run, the typing check, check_refs, the data commit.
```
Of that list, the citation and the runners' commit are done, and the pilot run and the data commit are the orchestrator's (the plan's item 3). Read `.scratch/showcase/step3c-account.md` whole: its findings are the earlier runs' and enter `method.md` only as a probe you ran gives them again.

**Assignment.** `docs/showcase/plan.md` "Step 3", "What remains of step 3", item 2, under the standing rule "Memory: what the state alone keeps alive". What the plan leaves to this card:
- **The order, and what a stop costs.** First the memory runners and probes on both sides (Ferrum's count as its allocator holds the live blocks, with the bytes requested and the blocks beside; a third construction beside the second in a probe on both sides), each changed runner smoke-run on one document; then `method.md`, measure by measure (opening; typing, with the two transactions at the tag and in cm6, the middle code point and the clusters on both sides, the clocks, and the Han note; memory; G8, with the build `g8.ts` loads), each claim with the probe or citation that shows it. Run every probe in a process of its own, with its output written under `.scratch/showcase/` and pasted into `method.md` from there.
- **A question, not a fix,** for a measure you cannot make fair, in `docs/showcase/questions.md` (the next id is Q7, as its header says).
- **Not yours:** the pilot `run` and its data, anything under `crates/` or `docs/parity/`.

**Write:** `docs/showcase/bench/ferrum-state/` (its `runners.json`, the files under `docs/showcase/bench/ferrum-state/rust/` and `docs/showcase/bench/ferrum-state/cm6/`, and the new `docs/showcase/bench/ferrum-state/method.md`), and `docs/showcase/questions.md`. Build output under `.scratch/showcase/target`; probes' output and drafts under `.scratch/showcase/`.

**Checks, run on your own output before you report, each output pasted:**
- `cargo build -q --release --locked --manifest-path docs/showcase/bench/ferrum-state/rust/Cargo.toml --target-dir .scratch/showcase/target`, and `node --check` on each `.mjs` file under `docs/showcase/bench/ferrum-state/cm6/`.
- Each changed runner run on one document, its output's fields named.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** one: `git add -- docs/showcase/bench/ferrum-state docs/showcase/questions.md`, then `git commit -m 'showcase: step 3, the memory count and method' -- docs/showcase/bench/ferrum-state docs/showcase/questions.md`.
