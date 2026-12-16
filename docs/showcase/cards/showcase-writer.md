# showcase: showcase-writer card

<!-- refs:planned tools/showcase.py docs/showcase/check-cases docs/showcase/corpus docs/showcase/corpus/documents docs/showcase/corpus/measure.py -->

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for and its honesty rules), and in `docs/showcase/plan.md` the section "Standing rules for every version" and the step your section names. Your step's text in the plan is the assignment; this card adds what the plan leaves to the orchestrator: your paths, your checks, your commit.

**The release you read.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nothing under `crates/` has changed since. cm6 is the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` held at 1.0.4. You write nothing under `crates/` or `docs/parity/`: the page reads the released crate as it is, and your write rules refuse those paths.

**Another run works beside you in the same working tree** (steps 1 and 2 run side by side). Its paths and yours are disjoint. Commit only your own paths, by name: `git commit -m '<message>' -- <your paths>`, never `git add -A` or `git commit -a`, which would take the other run's files. Do not edit, move or delete a file outside your **Write:** paragraph.

**Facts.** A fact about cm6 (what a function does, how `@codemirror/view` builds a transaction) comes from `mirrors/cm6/` with its `file:line`, or from a `cm6-researcher`; a fact about Rust, a crate or a platform from a `rust-researcher`. Never from memory: six escapes of `ferrum-state` were facts written from memory.

**Questions.** A choice of fairness, scope or wording that the plan, the brief and this card do not settle is a question in the shape of `CLAUDE.md` "Raising a question" (no options, no recommendation), written where your section says; you go on with what it does not block.

**Report.** End with: your commits and their paths; the checks your section names, run last, with their output pasted; the questions you raised; and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in it you did not use).

## Step 1, run S1: the check and the run driver

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 1. The check and the run driver: `tools/showcase.py`", every subcommand as it says. Who reads what you write, and what a defect costs:
- `check` is the gate of the page: the page's writer (a later run, never you) builds against it, the reviewer runs it, and the orchestrator runs it at the commit shown to the maintainer. A number it lets through unbound is a claim nobody checked on a public page; a false failure blocks the page. So `selftest` must show it failing on each defect it names, one page per failure in `docs/showcase/check-cases/`, and passing on a clean page.
- `check` defines the formatting vocabulary (`data-f`) and exports it, so that the page's `build.py` imports it rather than repeating it: a second copy of the formatting is two answers to one question.
- `run` is how every measurement of the page is made (the orchestrator's data run, step 6). It must time the code at the tag: it makes the tree with `python3 tools/at_commit.py <tag> <dir> --carry docs/showcase` (read its docstring), and `stamp.json` records the tree's HEAD so that a run at any other commit shows. `--out` of `tools/bench_report.py`, when G8 ran, goes under `.scratch/`.
- `shots` uses `/usr/bin/chromium` headless; there is no display.
- Every subcommand has its usage in the module docstring and `--help` prints it (`tools/check_refs.py` `HELP`).
- The row of `tools/showcase.py` in `tools/README.md` states what the tool does now, in the table's four columns, as the other rows do, with no trial record in it (`tools/check_refs.py` `TRIAL` fails on "tried" or "seen to fail" in a row); your trials go in your report.

**Write:** `tools/showcase.py`, its row in `tools/README.md` (that row only), `docs/showcase/check-cases/` (the pages `selftest` reads, and the `runners.json` of its trial run), and your questions in `.scratch/showcase/step1-questions.md` (the other run holds `docs/showcase/questions.md` now; the orchestrator moves yours there). Outputs of trial runs go under `.scratch/showcase/`.

**Checks, run on your own output before you report, each output pasted** (the tool does not exist before this run, so its subcommands are named here, not its command lines):
- `selftest`: passes, each case failing for its own reason and the clean one passing.
- `run` on a `runners.json` of the check cases (one trivial command per side) at `--tag ferrum-state-v0.2.0`, into `.scratch/showcase/`: `stamp.json` holds the tag's commit as the tree's HEAD.
- `shots` on a check-case page into `.scratch/showcase/shots/`: both widths made; look at both images.
- `--help` prints the usage; `python3 tools/check_refs.py tools --quiet`: 0 findings.

**Commit:** `git commit -m 'showcase: step 1, tools/showcase.py (check, selftest, run, shots)' -- tools/showcase.py tools/README.md docs/showcase/check-cases`

## Step 2, run S2: the corpus

**Redoes:** none

**Assignment.** `docs/showcase/plan.md` "Step 2. The corpus", as it says. Who reads what you write, and what a defect costs:
- Every size on the page comes from this corpus by rule: the typical document is the 50th percentile of notes by bytes, the large one the 99th, and an entry of G8 is labeled an extreme when its input exceeds the largest value any note holds in that entry's dimension (lines of a document, characters of one line, code points of one grapheme cluster). So `distribution.json` must hold those maxima per measure, overall and per source. A corpus that does not stand for what people edit makes every figure of the page misleading; say in your report what it cannot stand for, and raise a question where you doubt it.
- `measure.py` runs again with the same output: sources pinned by URL and commit, fetched into `.scratch/showcase/corpus/` (not committed), notes taken and measured in a fixed order. The step 4 checkpoint and every later version rerun it.
- Licenses: text is committed only from sources licensed MIT or Apache-2.0, each with its notice in `THIRD-PARTY-NOTICES.md` (create it at the root); a source under another open license is fetched and measured, never copied. `sources.json` records each source's license as its repository states it, with the file that states it.
- Notes, not the documentation of software: the first consumer is a desktop Markdown and notes editor. Seek notes in languages other than English, so that the share of non-ASCII text is measured, not assumed.

**Write:** `docs/showcase/corpus/` (`sources.json`, `measure.py`, `distribution.json`, `documents.json`, and the directory `docs/showcase/corpus/documents/`), `THIRD-PARTY-NOTICES.md`, and `docs/showcase/questions.md` (questions from Q1, as its header says; you hold the file during this run). Fetched sources go under `.scratch/showcase/corpus/`.

**Checks, run on your own output before you report, each output pasted:**
- `python3 docs/showcase/corpus/measure.py` twice: the second run leaves `git diff --stat docs/showcase/corpus/` empty.
- For each document of `documents.json`: its committed file's bytes and the percentile it stands for, and the source's license.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit:** `git commit -m 'showcase: step 2, the corpus of notes and its measurement' -- docs/showcase/corpus THIRD-PARTY-NOTICES.md docs/showcase/questions.md`
