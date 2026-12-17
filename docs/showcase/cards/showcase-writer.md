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

## Step 10, run S10b: Q16, Q17 and the findings that stand (M102)

**Continues:** 10

**Redoes:** 8b

**Stop-loss:** M102

**Assignment.** `docs/showcase/plan.md` "Step 10. The fix.", item 2 of its list, all six bullets: that text is your assignment. The decisions it applies: `docs/decisions/method.md` from the entry "2026-12-17 · The corpus's line lengths and the work beside typing that never met a keystroke" to the file's end (`sed -n '4061,$p'`), Q16, Q17 and M102. The findings that stand are in the last section of `docs/showcase/reviews/ferrum-state-0.2.0.md`, "Step 10, the findings read again (run R10, …)", read whole; for one:

From `docs/showcase/reviews/ferrum-state-0.2.0.md`:
```
- R4. Partly resolved, partly stands (verified). Each typical note's slowest keystroke now shows both rounds' values. Stands: "Ferrum about 47× faster" and "cm6 92%" on the typical Han note: the per-round ratios are 1.58 ms / 18.9 µs ≈ 84× and 253 µs / 20.4 µs ≈ 12×, the per-round shares of the target 158% and 25%. Stands: the pauses table gives the large notes' slowest (767 µs, 1.09 ms) without their rounds (1.85 ms and 335 µs for large Han). Readability: "one keystroke per round holds no more precision than its ratio shows" is hard for a new reader to parse.
```

What the plan leaves to this card:
- **Where you start.** The page at 84d3ff6: `docs/showcase/page/build.py` (`parallel`, `par_table`, `parallel_extreme`, `memory`, `g8_dimensions`), `prose.py` (`cond-corpus`, `parallel`), writing `docs/showcase/site/index.html`. Read of the page only what an item names.
- **On the extreme** (`g8-100n`), each way is read apart from its own outputs under `docs/showcase/data/ferrum-state/0.2.0/`, both rounds; a keystroke ratio only for a way where a keystroke met the work, and only roughly.
- **The label of `char.code_point_size`:** the list of such entries in `build.py`, each with the tag's `g8.rs` line it rests on, and the build fails when that line no longer holds; show it failing once on a line changed on purpose in a copy, and say so in your report.
- **A figure an item needs that the data lacks** is a question in `docs/showcase/questions.md`, not a runner change.
- **Not yours:** the plan, the README, the review file, the data, the runners, `tools/`.

**Write:** `docs/showcase/page/`, `docs/showcase/site/index.html`, `docs/showcase/questions.md`; screenshots and drafts under `.scratch/showcase/`.

**Checks, before each commit, each output pasted in your report:** `python3 docs/showcase/page/build.py` run twice, the second leaving the page unchanged, with the counts of each label class; `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase` exit 0; `python3 tools/showcase.py shots docs/showcase/site/index.html .scratch/showcase/shots-10b`, the changed parts looked at at each width and what you saw said; `python3 tools/check_refs.py docs/showcase --quiet` with no finding in your files.

**Commit** as each item passes, each message naming its items (`showcase: step 10, Q16`, `showcase: step 10, R4, R5`, …): `git commit -m '…' -- docs/showcase/page docs/showcase/site` (with `docs/showcase/questions.md` when you raised a question).

**Report:** for each sentence you changed, the data key or code line it rests on (the next reviewer checks against that list); a table of the six items, each with its commit or its question.
