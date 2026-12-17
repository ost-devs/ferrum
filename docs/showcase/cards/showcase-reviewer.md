# showcase: showcase-reviewer card

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for, its honesty rules, its levels), and in `docs/showcase/plan.md` the section "Standing rules for every version": they are what a claim is held to. Your definition says what you look for; this card says where.

**The release the page shows.** `ferrum-state` 0.2.0 (tag `ferrum-state-v0.2.0`, commit be5b6a3) against the published `@codemirror/state` 6.7.6. Facts about cm6 come from `mirrors/cm6/` with their `file:line`; facts about the crate from its source at the tag (`git show ferrum-state-v0.2.0:<path>`).

**Report.** End with: the review file's path and its commit, your counts by letter, and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in this card you did not use).

## Step 10, run R10c: the last reading (M102)

**Redoes:** 9

**Stop-loss:** M102

**What you read.** `docs/showcase/plan.md` "Step 10. The fix.", item 3 of its list, and the paragraph after it: what this reading finds is not fixed before the preview; it stands in the review file and goes to the maintainer. Two things, on the page `docs/showcase/site/index.html` at c1e2279:
- **The claims the writer's run changed.** The writer's list of each changed sentence and the key or code line it rests on is `.scratch/showcase/s10b-sentences.md`: places to check, not findings verified. Check each sentence against the data it binds (`data-k` on the page; `docs/showcase/data/ferrum-state/0.2.0/`, per round where the sentence speaks of rounds) and the decision it applies (`docs/decisions/method.md` from line 4061 to the file's end, `sed -n`: Q16, Q17, M102; `docs/decisions/ferrum-state.md` "2026-12-17 · Q236" for R7). The open question Q18 (`docs/showcase/questions.md`) is the writer's reading of the copying worker on `g8-100n`: a sentence that says no more than Q18 does is not a finding.
- **R1 and R13 on the screenshots**, at both widths: `.scratch/showcase/shots-10c/index-1280.png` and `index-390.png`, cut into tiles under `.scratch/showcase/review-10c/` (Pillow: `PYTHONPATH=.scratch/showcase/pylib`).
The earlier readings are the review file's sections; read of them only R1, R3, R4, R5, R7, R13 and the R10 account's label finding.

**Write:** an appended section "Step 10, the last reading (M102)" at the end of `docs/showcase/reviews/ferrum-state-0.2.0.md`: for each item (Q16, Q17 on the large notes, Q17 on the extreme, R4, R5, R7, the label, R1, R13), resolved or standing, with the page's text quoted and the data on the other side; a new finding only where a changed sentence states more than its data. Write each line when you confirm it, and commit the file as soon as half the items are written, then again at the end: at your report line, write and commit what you have confirmed.

**Commit:** `git commit -m 'showcase: step 10, the last reading' -- docs/showcase/reviews/ferrum-state-0.2.0.md`.
