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

## Step 8b, run S8b: all measurements, the selector, the costs

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 8b. The page: all measurements, the selector, the costs.", every item it lists, under its standing rules (above all "Every number bound" and "The data a page binds"). The decisions it applies, by line (`sed -n`): `docs/decisions/method.md` 4016 to the file's end (Q14, the data root), 3998 to 4015 (`method.md` "Memory" after step 5d); `docs/decisions/ferrum-state.md` 3502 to 3537 (Q236 and `state.imp.028`) and 3538 to the next `## ` (`state.imp.027`, `.026`, `.029`); the rows themselves in `docs/parity/ferrum-state/raw/improvements.jsonl` (the rows `state.imp.026` to `state.imp.029`). What the plan leaves to this card:
- **Where you start.** Step 8a's page is committed: `docs/showcase/page/build.py` (with `page.js`, `style.css`, `prose.py`) writes `docs/showcase/site/index.html`; its "all measurements" level is a stub with the stamp table in a `<details>`; its costs paragraph already names `.027`, `.028`, `.029` in a sentence each. Read `build.py` for the part you change, not whole.
- **Order of commits**, each once `check` passes: the re-rooting alone first (no figure changes: `check` binds the same 629 keys from the new root); then the three front additions; then "all measurements", the `g8-100n` figures and the selector; then the register rows' status; then the prose; `method.md` "Memory" apart.
- **The keys of the three additions**, as the consultant named them: `corpus/documents.json:documents[id=<doc>].target_range_one_source_left_out.lowest.value` and `.highest.value` (with each end's `.source_left_out`); `corpus/distribution.json:totals.sources`; `bench/ferrum-state/correctness.json:counts.fixtures`, `counts.by_replay.*`, `counts.by_op.*`.
- **Not yours:** `docs/showcase/plan.md`, `docs/showcase/README.md`, the data, the runners, `docs/parity/`, `tools/`.

**Write:** `docs/showcase/page/`, `docs/showcase/site/index.html`, `docs/showcase/bench/ferrum-state/method.md` (its "Memory" section only), and `docs/showcase/questions.md`. Screenshots and drafts under `.scratch/showcase/`.

**Checks, run on your own output before each commit, each output pasted in your report:**
- `python3 docs/showcase/page/build.py` run twice, the second leaving `docs/showcase/site/index.html` unchanged.
- `python3 tools/showcase.py check docs/showcase/site/index.html --data docs/showcase`: exit 0; and `git diff --stat 44dbe6b HEAD -- docs/showcase/corpus docs/showcase/bench/ferrum-state/correctness.json` printing nothing.
- `python3 tools/showcase.py shots docs/showcase/site/index.html .scratch/showcase/shots-8b`, the parts you changed looked at in each screenshot and what you saw at each width said in your report (the sandbox's Chromium lacks Devanagari, emoji and Hangul jamo fonts: say so, do not work around it).
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit** each part as it passes, `git add --` new files first, with explicit paths: `git commit -m 'showcase: step 8b, <part>' -- docs/showcase/page docs/showcase/site`, adding `docs/showcase/questions.md` when you raised a question; `method.md` apart, `git commit -m 'showcase: step 8b, method.md Memory' -- docs/showcase/bench/ferrum-state/method.md`.
