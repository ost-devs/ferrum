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

## Step 10, run S10: the fix after the review

**Redoes:** 8b

**Assignment.** `docs/showcase/plan.md` "Step 10. The fix.", the writer's part: first the labels of "all measurements" brought to the standing rule "Extremes are labeled by data" as Q15's decision words it (`docs/decisions/method.md` lines 4039 to the file's end, `sed -n`): a run of regional indicators its own dimension against `overall.ri_run_max_cp`, the class with neither label split by its reason, each entry classed from the input it builds (`fn entries` and the input functions of the tag's `crates/ferrum-state/benches/g8.rs`), never from a list of names, the count in each class printed by the build; then every finding R1 to R14 of `docs/showcase/reviews/ferrum-state-0.2.0.md` (commit 5d7b17b), each fixed in the page, or, for one you hold unfounded or that the plan's text itself causes (R12's wording is the plan's step 8a; R3 and R5 touch what the plan and `tools/bench_report.py`'s band say), a question in `docs/showcase/questions.md` in the shape of `CLAUDE.md` "Raising a question", with the finding's id. What the plan leaves to this card:
- **Where you start.** The page at cb4c0a8: `docs/showcase/page/build.py` (`g8_dimensions`, `DIMS`, `g8_rule`), `prose.py`, `page.js`, `style.css`, writing `docs/showcase/site/index.html`. Read each finding whole in the review file, and of the page only what it names.
- **A finding that needs a figure the data lacks** (a runner that measures something other than what the page needs) is a question, not a new runner: the runners are not yours.
- **Not yours:** `docs/showcase/plan.md`, `docs/showcase/README.md`, the review file, the data, the runners, `tools/`.

**Write:** `docs/showcase/page/`, `docs/showcase/site/index.html`, and `docs/showcase/questions.md`. Screenshots and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `python3 docs/showcase/page/build.py` run twice, the second leaving `docs/showcase/site/index.html` unchanged; the counts of each label class it prints.
- `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase`: exit 0; and `git diff --stat 44dbe6b HEAD -- docs/showcase/corpus docs/showcase/bench/ferrum-state/correctness.json` printing nothing.
- `python3 tools/showcase.py shots docs/showcase/site/index.html .scratch/showcase/shots-10`, the parts you changed looked at at each width (cut into parts as step 8b's run did), and what you saw said in your report.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit** as each part passes, `git add --` new files first: the labels, `git commit -m 'showcase: step 10, the extreme labels (Q15)' -- docs/showcase/page docs/showcase/site`; then the findings, one commit or a few, each message naming the findings it fixes (`showcase: step 10, R<n>, R<m>`), with `docs/showcase/questions.md` when you raised a question. End with a table: each finding, fixed (its commit) or its question's id.
