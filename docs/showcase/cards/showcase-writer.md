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

## Step 8a, run S8a: the page, design and front

<!-- refs:planned docs/showcase/page docs/showcase/site -->

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 8a. The page: design and front.", as it says, under its standing rules (above all "Cards": `build.py` committed once it renders every bound figure of the front with `check` passing, before the prose, which is committed apart). `docs/showcase/README.md` is the brief; its "Honesty, checked rather than promised" is what `check` enforces. The decisions the page rests on, by line (`sed -n`), read as each part of the front needs them: `docs/decisions/method.md` 3258 to 3319 (the page apart from the stages), 3320 to 3352 (every size and the sizes people edit), 3353 to 3381 (memory, cold start, parallel work), 3534 to 3557 (every stamp leaf on the page), 3750 to 3770 (the corpus's limit on the page), 3873 to 3900 (cm6's three ways in parallel work), 3922 to 3952 (memory as what dropping frees), 3977 to the file's end (correctness, Q12). What the plan leaves to this card:
- **The data.** Step 6's run is committed under `docs/showcase/data/ferrum-state/0.2.0/` (commit 2815b47): `stamp.json`, `summary.json` (each figure's mean, `s` and band over the two runs), `entries.json` (G8), and each runner's outputs under `docs/showcase/data/ferrum-state/0.2.0/<runner>/<run>/out/`. What each output's fields mean is in `docs/showcase/bench/ferrum-state/method.md` (`grep -n '^## '` gives its sections); the correctness cases are `docs/showcase/bench/ferrum-state/correctness.json`; the corpus is `docs/showcase/corpus/documents.json` and `distribution.json`.
- **The targets** a figure is set against are `docs/foundation/ferrum-foundation.md` §1 "Goals"; read only that section.
- **Every number** the page shows is bound to a data key as `check` defines it (`python3 tools/showcase.py --help` lists its codes); none is typed into the page. A figure the data cannot give, or a claim you cannot bind, is left out and named in your report, or raised as a question in `docs/showcase/questions.md` (the next id is in its header).
- **Costs** the front states include the memory of the states of one typing kept (Ferrum's larger, Q236 of `docs/parity/ferrum-state/questions.md`, which step 7 decides beside you): state it from the data, without a cause.
- **Design.** One self-contained HTML file, readable and responsive at both widths `shots` takes, for a person who edits text, not a benchmark reader; plain, accurate captions; no figure without its condition.
- **Step 7 runs beside you** (a consultant's call on `docs/parity/ferrum-state/`); its paths and yours are disjoint.
- **Not yours:** `docs/showcase/plan.md`, `docs/showcase/README.md`, the data, the runners, `tools/`.

**Write:** `docs/showcase/page/` (`build.py` and its sources), `docs/showcase/site/index.html`, and `docs/showcase/questions.md`. Screenshots and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `python3 docs/showcase/page/build.py` run twice, the second leaving `docs/showcase/site/index.html` unchanged.
- `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase/data/ferrum-state/0.2.0`: exit 0.
- `python3 tools/showcase.py shots docs/showcase/site/index.html .scratch/showcase/shots-8a`, each screenshot opened with the Read tool and what you saw at each width said in your report.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** in two, `git add --` new files first: `git commit -m 'showcase: step 8a, build.py and the bound front' -- docs/showcase/page docs/showcase/site`; then `git commit -m 'showcase: step 8a, the prose' -- docs/showcase/page docs/showcase/site`, adding `docs/showcase/questions.md` to either when you raised a question.
