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

## Step 10, run S10b: the corpus's line lengths and the work beside typing (Q16, Q17)

**Continues:** 10

**Redoes:** 8b

**Assignment.** `docs/showcase/plan.md` "Step 10. The fix.", its run "for the decisions on Q16 and Q17": the decision is `docs/decisions/method.md` lines 4061 to 4083 (`sed -n`), read whole; its question on the corpus reads:

From `docs/decisions/method.md`:
```
**Q16. Question.** The page says the corpus's notes have "lines shorter than a prose writer's"; nothing in the repository measures a prose writer's lines.
```

Two claims change, nothing else:
- **`cond-corpus`** (`docs/showcase/page/prose.py`): the comparison with a prose writer's lines leaves; the corpus's line lengths are stated from `docs/showcase/corpus/distribution.json` `overall.line_chars_p50` and `overall.line_chars_p90`, bound, with the sentence that prose notes join the corpus before the version that shows `ferrum-view`.
- **"Work beside typing"** (`build.py` `parallel`, `par_table`, `parallel_extreme`; `prose.py` `parallel`): the verdicts become what the work costs the thread that handles typing, each way, from `summary.json`'s `handoffs`, the main variant's `searches`, `copies` and `sends`, each labeled with what it counts (per search, per change; the changes worker's one initial copy and its second copy of the text said beside). The keystrokes' times stay in the table as data; no keystroke ratio is stated as the work's effect where no keystroke met the work; the note's counts of slices ended for a keystroke stay. The extreme (`g8-100n`) follows the same rule, its ratios given roughly as now. A figure the decision names that `summary.json` lacks is a question in `docs/showcase/questions.md`, not a runner change.
- **Where you start:** the page at 84d3ff6 and the review's appended section "Step 10, the findings read again" in `docs/showcase/reviews/ferrum-state-0.2.0.md`, read for the two claims only.
- **Not yours:** the plan, the README, the review file, the data, the runners, `tools/`.

**Write:** `docs/showcase/page/`, `docs/showcase/site/index.html`, `docs/showcase/questions.md`; screenshots and drafts under `.scratch/showcase/`.

**Checks, before each commit, each output pasted in your report:** `python3 docs/showcase/page/build.py` run twice, the second leaving the page unchanged; `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase` exit 0; `python3 tools/showcase.py shots docs/showcase/site/index.html .scratch/showcase/shots-10b`, the two changed parts looked at at each width and what you saw said; `python3 tools/check_refs.py docs/showcase --quiet` with no finding in your files.

**Commit:** `git commit -m 'showcase: step 10, Q16 and Q17 on the page' -- docs/showcase/page docs/showcase/site` (with `docs/showcase/questions.md` if you raised a question).
