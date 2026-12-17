# showcase: showcase-writer card

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for and its honesty rules), and in `docs/showcase/plan.md` the section "Standing rules for every version" and the step your section names. Your step's text in the plan is the assignment; this card adds what the plan leaves to the orchestrator: your paths, your checks, your commit.

**The release you read.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nothing under `crates/` has changed since. cm6 is the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` held at 1.0.4. You write nothing under `crates/` or `docs/parity/`: the page reads the released crate as it is, and your write rules refuse those paths.

**Another run may work beside you in the same working tree** (the plan runs some steps side by side). Its paths and yours are disjoint. Commit only your own paths, by name: `git commit -m '<message>' -- <your paths>`, never `git add -A` or `git commit -a`, which would take the other run's files. Do not edit, move or delete a file outside your **Write:** paragraph.

**Drafts and scratch files** go under `.scratch/showcase/`, never the session's scratchpad the harness names: your write rules refuse any path outside your **Write:** paragraph and `.scratch/`, and a refused write loses what it held (step 2b's first run lost its draft that way).

**Facts.** A fact about cm6 (what a function does, how `@codemirror/view` builds a transaction) comes from `mirrors/cm6/` with its `file:line`, or from a `cm6-researcher`; a fact about Rust, a crate or a platform from a `rust-researcher`. Never from memory: six escapes of `ferrum-state` were facts written from memory.

**Questions.** A choice of fairness, scope or wording that the plan, the brief and this card do not settle is a question in the shape of `CLAUDE.md` "Raising a question" (no options, no recommendation), written where your section says; you go on with what it does not block.

**Report.** End with: your commits and their paths; the checks your section names, run last, with their output pasted; the questions you raised; and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in it you did not use).

## Step 2b, run S2b-c: the corpus, weighted by source, continued

**Redoes:** 2

**Continues:** 2b

Step 2's output (commit a5b17dd) is redone for the rules the consultant decided on Q1 to Q4 (`docs/decisions/method.md`, the entries "The showcase's documents: each source weighs the same, and size and script vary apart" and "The showcase's texts: a block of text, typed and pasted"). A first run of this step stopped at its report line with nothing committed; its edit of `docs/showcase/corpus/measure.py` is in the working tree (`git diff docs/showcase/corpus/measure.py` shows it). Its account of each item:

From `.scratch/showcase/step2b-account.md`:
```
2. `distribution.json`, `documents.json`, `documents/`: not started (written by the script; the old `typical.txt`, `large.txt` and `paragraph.txt` are still there).
3. `THIRD-PARTY-NOTICES.md`: not started. Which sources need a new notice depends on the picks. The section's intro sentence says "each under the MIT License", which becomes false if the Apache-2.0 source (`simonw/til`) is picked. `jbranchaud/til` and `aleroses/notes` keep their notices even if none of their text stays committed.
4. `docs/showcase/questions.md`: no question raised.
```

Item 1 of that file (what of `measure.py` is written and what its `main` still lacks) is your first read after the diff: read `.scratch/showcase/step2b-account.md` whole. Its design of the missing tail is the stopped run's, not a decision: where the plan or the decisions say otherwise, they hold. Step 2's output is the baseline: `git show a5b17dd:docs/showcase/corpus/distribution.json`; its `by_source` should come out unchanged.

**Assignment.** `docs/showcase/plan.md` "Step 2b. The corpus, weighted by source", as it says, under the rules its "Standing rules for every version", "The sizes people edit", now states (*Weights*, *Documents*, *Texts*). What you start from and who reads it:
- Step 2's `measure.py` stands: its sources, fetching, UAX #29 segmentation, line split and block (paragraph) definition are kept; what changes is how percentiles are weighted and how documents and blocks are picked. The fetched sources and Unicode data are already under `.scratch/showcase/corpus/`, so `--offline` works from the start.
- Step 3 (the pilot runners) reads the ids and files of `documents.json` as you commit them: four documents (typical and large, in each of the two scripts the rule picks) and two blocks (one per script). Name each id after its size or block and its script, so that a runner can name it without reading anything else.
- The page shows, for each percentile a document or text is picked at, its range with one source left out: `distribution.json` must hold, for each, the lowest and highest value and which source was left out for each.
- A source whose text you commit for the first time is MIT or Apache-2.0 and gets its notice in `THIRD-PARTY-NOTICES.md` (the file exists: add a section, keep what is there). The decision's "committable" means exactly that.

**Write:** `docs/showcase/corpus/` (`measure.py`, `distribution.json`, `documents.json`, and the directory `docs/showcase/corpus/documents/`, where a file no entry names any more is removed), `THIRD-PARTY-NOTICES.md`, and `docs/showcase/questions.md` (the next id is Q6, as its header says). Fetched data stays under `.scratch/showcase/corpus/`.

**Checks, run on your own output before you report, each output pasted:**
- `python3 docs/showcase/corpus/measure.py --offline` once to write, then once more after your commit: `git status --porcelain docs/showcase/corpus` empty after the second.
- For each entry of `documents.json`: its id, bytes, lines, script, source and license, the weighted percentile it stands at, and its range with one source left out.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit:** `git commit -m 'showcase: step 2b, the corpus weighted by source, documents in two scripts' -- docs/showcase/corpus THIRD-PARTY-NOTICES.md docs/showcase/questions.md` (a removed file is taken by the path of its directory).
