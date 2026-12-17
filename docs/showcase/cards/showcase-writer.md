# showcase: showcase-writer card

<!-- refs:planned docs/showcase/bench/ferrum-state/method.md docs/showcase/bench/ferrum-state/runners.json docs/showcase/data/ferrum-state/pilot -->

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for and its honesty rules), and in `docs/showcase/plan.md` the section "Standing rules for every version" and the step your section names. Your step's text in the plan is the assignment; this card adds what the plan leaves to the orchestrator: your paths, your checks, your commit.

**The release you read.** Tag `ferrum-state-v0.2.0` (commit be5b6a3); nothing under `crates/` has changed since. cm6 is the published npm package `@codemirror/state` 6.7.6 with `@marijn/find-cluster-break` held at 1.0.4. You write nothing under `crates/` or `docs/parity/`: the page reads the released crate as it is, and your write rules refuse those paths.

**Another run may work beside you in the same working tree** (the plan runs some steps side by side). Its paths and yours are disjoint. Commit only your own paths, by name: `git add -- <your paths>` first (a `git commit -- <paths>` takes no file git does not track yet: step 2b's first commit left its new documents out), then `git commit -m '<message>' -- <your paths>`; never `git add -A` or `git commit -a`, which would take the other run's files. Do not edit, move or delete a file outside your **Write:** paragraph.

**Drafts and scratch files** go under `.scratch/showcase/`, never the session's scratchpad the harness names: your write rules refuse any path outside your **Write:** paragraph and `.scratch/`, and a refused write loses what it held (step 2b's first run lost its draft that way).

**Facts.** A fact about cm6 (what a function does, how `@codemirror/view` builds a transaction) comes from `mirrors/cm6/` with its `file:line`, or from a `cm6-researcher`; a fact about Rust, a crate or a platform from a `rust-researcher`. Never from memory: six escapes of `ferrum-state` were facts written from memory.

**Questions.** A choice of fairness, scope or wording that the plan, the brief and this card do not settle is a question in the shape of `CLAUDE.md` "Raising a question" (no options, no recommendation), written where your section says; you go on with what it does not block.

**Report.** End with: your commits and their paths; the checks your section names, run last, with their output pasted; the questions you raised; and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in it you did not use).

## Step 3, run S3-c: the runners, pilot (opening, typing, memory, G8), continued

**Redoes:** none

**Continues:** 3

A first run of this step stopped at its report line with nothing committed; what it wrote is in the working tree under `docs/showcase/bench/ferrum-state/` (`git status --porcelain --untracked-files=all docs/showcase/bench` lists it). Its account of each item:

From `.scratch/showcase/step3-account.md`:
```
   - Missing: `runners.json` (the eight entries and their shell commands), and `method.md` (the citations, the probes' output, the Han-typing note).
2. npm packages: written, not committed. `dependencies` holds `@codemirror/state` 6.7.6, `@marijn/find-cluster-break` 1.0.4 and `tsx` 4.23.16; no `devDependencies`; the lockfile is generated.
3. Verify at the tag and cite: worked out, not written to `method.md`.
```

Read `.scratch/showcase/step3-account.md` whole after the files it names: it holds the citations worked out, the probes' findings (a cm6 line keeps its whole source string; the memory probe's negative growth, cause not found) and the paths the remaining pieces need. Its findings are a run's, not decisions: where the plan or the decisions say otherwise, they hold; a finding you cannot reproduce is not written into `method.md`. Rebuild the Ferrum binaries before any measure. What remains, in order: `runners.json`; the G8 entries; the memory probes, one process per document, until `method.md` can say what each side counts or a question says why it cannot; `method.md`; the runners' commit; the pilot run and its commit. `stamp.json`'s `npm` now lists only the packages installed (`tools/showcase.py` `_npm`, fixed for the optional packages of other platforms the first run found).

**Assignment.** `docs/showcase/plan.md` "Step 3. The runners, pilot: opening, typing, memory.", as it says. What the plan leaves to this card:
- **Inputs.** The documents and blocks are the entries of `docs/showcase/corpus/documents.json` as committed at bb96625: documents `typical-latin` (the headline), `large-latin`, `typical-han`, `large-han`; blocks `block-latin`, `block-han`; each entry's `file` is its text. A runner reads them by id from that file, never a copy of its own. A document's typed text is the block of its `script`.
- **Process layout.** Each document and side runs in a process of its own (the decision on Q2). `tools/showcase.py run` reads `runners.json` as its `--help` says (`run:`): one entry is one shell command, run once per round. Name the entries `opening-ferrum`, `opening-cm6`, `typing-ferrum`, `typing-cm6`, `memory-ferrum`, `memory-cm6`, `g8-ferrum`, `g8-cm6`, and let an entry's command start one process per document; `method.md` states which process measures what.
- **npm packages** (the decision on Q5, "Every leaf of a run's stamp is on the page"): a package the runners load at run time (a TypeScript loader such as `tsx`) goes in `dependencies` of `docs/showcase/bench/ferrum-state/cm6/package.json`, because `stamp.json`'s `npm` lists it and the page shows it; a package used only to build or type-check goes in `devDependencies`. The lockfile is committed.
- **Verify at the tag and cite in `method.md`, or raise a question:** the `ferrum-state` 0.2.0 calls that build the two transactions on Ferrum's side (its counterparts of `replaceSelection` and of `insertNewline`'s spec, read in `crates/ferrum-state/` at tag `ferrum-state-v0.2.0`), against cm6's typed-text transaction in `mirrors/cm6/view/src/domchange.ts` (`applyDOMChangeInner`) and `insertNewline` (`mirrors/cm6/commands/src/commands.ts:810`); and how "the middle code point" and "one grapheme cluster" are computed the same way on both sides (Ferrum counts UTF-8 bytes, cm6 UTF-16 units: `docs/parity/ferrum-state/design.md:34`, `mirrors/cm6/state/src/text.ts:234`).
- **Han typing.** `method.md` says that each Han character is typed here as one keystroke, and that an input method committing a word or a phrase makes fewer, larger transactions; the page labels it, the runner does not model it.
- **G8 in the tree.** `cargo bench -q -p ferrum-state --bench g8` writes `docs/parity/ferrum-state/bench/rust.jsonl` and `g8.ts` writes `docs/parity/ferrum-state/bench/cm6.jsonl` (`crates/ferrum-state/benches/g8.rs:1278`, `docs/parity/ferrum-state/bench/g8.ts:526`), tracked files outside `docs/showcase/`; `run` fails after a runner that leaves such a file changed. The two G8 entries copy their record out to their `outputs` and leave the tree's file as the tag has it.

**Write:** `docs/showcase/bench/ferrum-state/` (`docs/showcase/bench/ferrum-state/rust/` with its `Cargo.toml` and `Cargo.lock`, `docs/showcase/bench/ferrum-state/cm6/` with its `package.json` and `package-lock.json`, `docs/showcase/bench/ferrum-state/runners.json`, `docs/showcase/bench/ferrum-state/method.md`), `docs/showcase/data/ferrum-state/pilot/` (what `run` writes there), and `docs/showcase/questions.md` (the next id is Q6). Build output (Cargo's target directory, npm's installed modules) is never committed. Drafts under `.scratch/showcase/`.

**Checks, run on your own output before you report, each output pasted:**
- `python3 tools/showcase.py run ferrum-state --tag ferrum-state-v0.2.0 --runs 1 --only opening-ferrum,opening-cm6,typing-ferrum,typing-cm6,memory-ferrum,memory-cm6,g8-ferrum,g8-cm6 --out docs/showcase/data/ferrum-state/pilot`, from a committed `docs/showcase/bench/ferrum-state/` (so that `stamp.json`'s `runners` names a commit without "with uncommitted changes"), its output whole.
- `cargo tree` in `docs/showcase/bench/ferrum-state/rust/` and at the root of the tag's tree, compared for every dependency of `ferrum-state` (the plan's "Ferrum as applications build it").
- For each typing output: the keystrokes timed (at least 1,000 steady), the first typing apart, and the length of the line typed into in each side's unit.
- `python3 tools/check_refs.py docs/showcase --quiet`: 0 findings.

**Commit,** in two: the runners first, `git commit -m 'showcase: step 3, the pilot runners and method' -- docs/showcase/bench/ferrum-state docs/showcase/questions.md`; then, after the run, `git commit -m 'showcase: step 3, the pilot data' -- docs/showcase/data/ferrum-state/pilot`.
