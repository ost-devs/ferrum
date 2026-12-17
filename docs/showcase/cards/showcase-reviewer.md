# showcase: showcase-reviewer card

The sections of the runs of this role not yet merged, and what every run of the role for the current version shares (`docs/workflow/README.md` §5 "Context"). A merged run's section leaves this file in the commit that merges it (M64).

**Every run of the first version (`ferrum-state` 0.2.0).**

**Read first, whole, with the Read tool:** `docs/showcase/README.md` (what the page is for, its honesty rules, its levels), and in `docs/showcase/plan.md` the section "Standing rules for every version": they are what a claim is held to. Your definition says what you look for; this card says where.

**The release the page shows.** `ferrum-state` 0.2.0 (tag `ferrum-state-v0.2.0`, commit be5b6a3) against the published `@codemirror/state` 6.7.6. Facts about cm6 come from `mirrors/cm6/` with their `file:line`; facts about the crate from its source at the tag (`git show ferrum-state-v0.2.0:<path>`).

**Report.** End with: the review file's path and its commit, your counts by letter, and the two lines of `CLAUDE.md` "Reporting from a card" (what you looked up outside this card and where; what in this card you did not use).

## Step 10, run R10: the findings read again

**Redoes:** 9

**What you read.** `docs/showcase/plan.md` "Step 10. The fix.", the reviewer's part: the claims of the findings R1 to R14 of `docs/showcase/reviews/ferrum-state-0.2.0.md` only, on the page as step 10's run left it (`docs/showcase/site/index.html` at 84d3ff6, built by `docs/showcase/page/build.py`), and the extreme labels of "all measurements" the same run rebuilt (9582eb7) to the standing rule "Extremes are labeled by data" (`docs/decisions/method.md` lines 4039 to the file's end, `sed -n`). For each finding: the page's text now at its place, quoted, and whether the finding stands, is resolved, or became another; a new finding only where a fix itself states more than its data. R3 and R12 are also questions (Q17, Q16 of `docs/showcase/questions.md`) that a consultant decides beside you: read the page's text for them as it is. Screenshots: `.scratch/showcase/shots-10/index-1280.png` and `index-390.png`, cut into tiles under `.scratch/showcase/review-10/` (Pillow under `.scratch/showcase/pylib`); the sandbox lacks Devanagari, emoji and Hangul jamo fonts. The data and runners are where step 9's section named them; `check` passes (4,416 bound).

**Write:** an appended section "Step 10, the findings read again" at the end of `docs/showcase/reviews/ferrum-state-0.2.0.md`, one line or more per finding; nothing above it changes. Drafts and tiles under `.scratch/showcase/`.

**Commit:** `git commit -m 'showcase: step 10, the findings read again' -- docs/showcase/reviews/ferrum-state-0.2.0.md`.
